'use strict';

import gulp from 'gulp';
import concat from 'gulp-concat';
import { mkdirp } from 'mkdirp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { finished } from 'node:stream/promises';
import through from 'through2';

import wrapPath from './wrap-path.js'

// Resolve once the stream has finished writing all of its output to disk.
// gulp.dest only emits 'end' after each file has been flushed, so we drain the
// readable side (to avoid backpressure stalling it) and wait for it to end.
const written = (stream) => {
    stream.resume();
    return finished(stream);
};

// gulp-concat gives its output the newest input's mtime and gulp.dest writes
// that back, so a rebuild that only changes the app.<timestamp> name leaves a
// fragment's size and mtime as they were. Gradle's file hash cache then reuses
// the old hash and compileGroovyPages keeps the stale fragment, so the GSP links
// an app.<timestamp>.js that no longer exists. Stamp the time of this write.
const stampWriteTime = () => through.obj((file, encoding, callback) => {
    file.stat.mtime = new Date();
    callback(null, file);
});

export const build = async (isDebug, options) => {
    let appSrc, jsPaths, modulePaths, cssSrc;
    if (isDebug) {
        appSrc = './build/debug/**/*';
        jsPaths = options.paths.vendor.js.concat(options.paths.app.js.debug);
        modulePaths = options.paths.app.modules.debug;
        cssSrc = options.paths.vendor.css.concat(options.paths.app.css.debug).map(path => options.webDir + path);
    } else {
        appSrc = './build/release/**/*';
        jsPaths = options.paths.app.js.release;
        modulePaths = options.paths.app.modules.release;
        cssSrc = options.paths.vendor.css.concat(options.paths.app.css.release).map(path => options.webDir + path);
    }

    // A release links one concatenated app.<timestamp>.js that already contains
    // every vendor library (see concatJsTask), so copying them in individually
    // would ship roughly a megabyte the page never requests. Debug links each
    // library separately and still needs them on disk. Stylesheets are linked
    // individually in both modes, so they are always copied.
    const externalAssetStreams = [
        ...(options.paths.vendor.cssAssets || []),
        ...(isDebug ? options.paths.vendor.jsAssets || [] : []),
    ].filter(asset => asset.src.startsWith('./node_modules/')).map(asset => {
        const destination = path.join(options.webDir, path.posix.dirname(asset.publicPath));
        return gulp.src(asset.src, { base: path.dirname(asset.src), encoding: false })
            .pipe(gulp.dest(destination));
    });

    // Copy all web assets first and wait until they are fully written, since
    // the GSP fragments below read the copied files back from disk. Each source
    // is copied as its own pipeline (rather than a single merged stream) so we
    // can reliably await completion of every write. encoding: false keeps gulp 5
    // from re-encoding binary assets (fonts, images) as UTF-8, which corrupts them.
    await Promise.all([
        written(gulp.src(appSrc, { encoding: false }).pipe(gulp.dest(options.webDir))),
        written(gulp.src('./web/img/**/*', { base: './web/', encoding: false }).pipe(gulp.dest(options.webDir))),
        ...externalAssetStreams.map(written),
    ]);

    await mkdirp(options.outputDir);

    const writeFragment = (fragment, tags) => fs.writeFile(
        path.join(options.outputDir, fragment),
        tags.length ? tags.join('\n') + '\n' : ''
    );

    // The path a tag links, relative to the public resources root, as
    // resource(file:) expects
    const tagFor = (wrap, publicPath) =>
        wrap(path.relative(options.relativeDir, path.resolve(options.webDir + publicPath)));

    await Promise.all([
        written(gulp.src([options.paths.favicon].map(path => options.webDir + path))
            .pipe(wrapPath(options.relativeDir, options.faviconWrap))
            .pipe(concat('_favicon.gsp'))
            .pipe(stampWriteTime())
            .pipe(gulp.dest(options.outputDir))),

        // Classic scripts first, then the console's module script, which
        // expects them as globals. Module scripts are deferred, so it runs once
        // the document has been parsed.
        writeFragment('_js.gsp', [
            ...jsPaths.map(publicPath => tagFor(options.jsWrap, publicPath)),
            ...modulePaths.map(publicPath => tagFor(options.moduleWrap, publicPath)),
        ]),

        written(gulp.src(cssSrc)
            .pipe(wrapPath(options.relativeDir, options.cssWrap))
            .pipe(concat('_css.gsp'))
            .pipe(stampWriteTime())
            .pipe(gulp.dest(options.outputDir))),
    ]);

    // Webjar assets have no file under webDir to wrap, so they get their own
    // fragments rather than being folded into _css.gsp/_js.gsp: index.gsp
    // renders them ahead of those fragments (preserving cascade and load order)
    // and only when the consuming app has not set
    // grails.plugin.console.webjars.enabled = false. They resolve against the
    // app's /webjars/** classpath mapping at runtime. Written unconditionally,
    // empty if there are no tags, so the render never hits a missing template.
    const webjars = options.paths.vendor.webjars || { css: [], js: [] };
    const moduleWebjars = options.paths.vendor.moduleWebjars || [];
    await Promise.all([
        writeFragment('_webjarsCss.gsp', webjars.css.map(options.webjarCssWrap)),
        writeFragment('_webjarsJs.gsp', webjars.js.map(options.webjarJsWrap)),
        // the import map has to precede every module script on the page, so this
        // fragment is rendered in <head>
        writeFragment('_webjarsModules.gsp', moduleWebjars.length ? [options.moduleShim(moduleWebjars)] : []),
    ]);
};
