[![Java CI](https://github.com/grails-plugins/grails-web-console/actions/workflows/gradle.yml/badge.svg)](https://github.com/grails-plugins/grails-web-console/actions/workflows/gradle.yml)

# Grails Web Console

## Summary
A web-based Groovy console for interactive runtime application management and debugging

![Screenshot](.github/images/screenshot.png)

## Versions

- `1.X` for Grails 2
- `2.0.X` for Grails 3.0 - 3.2
- `2.2.X` for Grails 3.3+
- `4.X.X` for Grails 4+
- `5.X.X` for Grails 5+
- `6.X.X` for Grails 6+
- `7.X.X` for Grails 7+
- `8.X.X` for Grails 8+
- `9.X.X` for Grails 9+

### Webjars (8.x)

As of 8.x the plugin no longer bundles its third-party libraries in its own
resources. It declares them as transitive runtime dependencies, served through
Spring Boot's standard `/webjars/**` classpath mapping, in two groups:

- **Replaceable** — `org.webjars.npm:bootstrap` and
  `org.webjars.npm:bootstrap-icons`, linked with ordinary `<link>` and `<script>`
  tags. An application that already ships these can supply its own; see below.
  The console does not use jQuery (9.x and later), so it no longer brings one.
- **Not replaceable** — CodeMirror 6, which is ES-module-only. The plugin emits
  an import map covering the whole module graph (`@codemirror/*`, `@lezer/*`,
  `codemirror-lang-groovy`, `style-mod`, `crelt`, `w3c-keyname`,
  `@marijn/find-cluster-break`), which the console's module script imports
  through. Asset tags cannot substitute for that, so these are always
  plugin-supplied and **must not be excluded**.

Two things follow:

- If your security configuration restricts URLs, `/webjars/**` must remain
  reachable. The console does not work at all without Bootstrap's script, which
  runs its dropdowns and dialogs, or without CodeMirror.
- The console links whatever webjar version your application actually resolves
  (your dependency management — typically the `grails-bom` platform — wins over
  the plugin's requested version), so overriding any of these versions in your
  app is safe. Bootstrap has no version pinned here at all; the BOM supplies it.
  The BOM does not manage CodeMirror, so those carry versions from the plugin's
  `gradle.properties`, and the import map resolves each module's version from
  the classpath at render time.

#### Serving the same files from elsewhere

`/webjars/**` is served by the application itself. To serve those exact files from somewhere else —
a CDN the application already mirrors its static files to, or a host that keeps `/webjars/**` off
its own origin — point the plugin at that base instead:

```yaml
grails:
    plugin:
        console:
            webjars:
                baseUrl: 'https://cdn.example.com/webjars'
```

Every link the plugin emits follows it, the import map included, keeping the version each URL
carries resolved from the classpath. The default is `<contextPath>/webjars`, which needs no
configuration. This is a different choice from the one below: here the plugin still decides which
files and versions it needs, and only where they are fetched from changes.

#### Supplying your own copies

An application that already ships these — through asset-pipeline, its own webjar
dependencies, or a CDN — can opt out of the plugin's:

```yaml
grails:
    plugin:
        console:
            webjars:
                enabled: false
```

That suppresses the `<link>` and `<script>` tags for the replaceable
libraries. The CodeMirror import map is unaffected — it is emitted either way.
Drop the two runtime dependencies too, so those jars stop shipping:

```groovy
implementation('org.grails.plugins:grails-web-console:9.0.0-SNAPSHOT') {
    exclude group: 'org.webjars.npm', module: 'bootstrap'
    exclude group: 'org.webjars.npm', module: 'bootstrap-icons'
}
```

Do not exclude the `codemirror__*` and `codemirror-lang-groovy` artifacts; the
editor will not load without them. Supplying Bootstrap's stylesheet and script and
the Bootstrap Icons stylesheet then becomes your job — all of them, since the
flag is all-or-nothing. Point `grails.plugin.console.layout` at a layout of your
own that emits the tags ahead of `<g:layoutHead/>`, so the console's own
stylesheets still win the cascade:

```gsp
<head>
  <asset:stylesheet href="webjars/bootstrap/%/dist/css/bootstrap.css"/>
  <asset:stylesheet href="webjars/bootstrap-icons/%/font/bootstrap-icons.css"/>
  <asset:javascript src="webjars/bootstrap/%/dist/js/bootstrap.bundle.js"/>
  <g:layoutHead/>
</head>
```

The bundled `app/` in this repository runs exactly this arrangement, so the
recipe is exercised on every build.

`%` (or `*`) stands in for the version, so the layout survives a Bootstrap
upgrade — asset-pipeline matches it against the compiled manifest in production
and against its classpath resolvers in development. Keep exactly one version of
each webjar on the classpath: the wildcard takes the first manifest key that
matches, and iteration order is unspecified.

Missing stylesheets leave the console unstyled; missing Bootstrap's script leaves
its menus and dialogs dead, and missing CodeMirror leaves it blank. An application
that upgraded from 8.x can drop a jQuery it supplied only for the console.

## Installation

The plugin is published to Maven Central. Add a dependency in build.gradle

```groovy
dependencies {
    implementation 'org.grails.plugins:grails-web-console:9.0.0-SNAPSHOT'
}
```

Until Grails 9.0.0 is released, 9.x is published only as snapshots, built
against Grails 9.0.0-M1, to
`https://repo.grails.org/artifactory/plugins3-snapshots-local`. Add that
repository to the build to use them.


## Usage

Use a browser to navigate to the /console page of your running app, e.g. http://localhost:8080/{app-name}/console

Type any Groovy commands in the console text area, then click on the execute button. The console plugin relies on Groovy Shell. Lookup Groovy Shell documentation for more information.
The Groovy Shell uses the Grails classloader, so you can access any class or artifact (e.g. domain classes, services, etc.) just like in your application code.

## Saving/loading scripts

Click on the `Save` button to save the current script.

Use the Storage pane to navigate existing files. Click on a file to load it into the editor.

There are currently two storage options available:

### Local Storage

Local Storage uses HTML5 [Web Storage](http://dev.w3.org/html5/webstorage/). The files are serialized and stored in the browser as a map under the key `gconsole.files`.

### Remote Storage

Remote Storage uses the filesystem of the server on which the application is running.

## Writing to the browser console

Calls made to the implicit `console` variable will be executed on the browser's console.
The arguments are serialized as JSON and the calls are queued to run after the script completes.

Example:
![Screenshot](.github/images/screenshot2.png)

## Implicit variables

The following implicit variables are available:

* `ctx` - the Spring [ApplicationContext](http://static.springsource.org/spring/docs/3.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)
* `grailsApplication` - the [GrailsApplication](http://grails.org/doc/latest/api/org/codehaus/groovy/grails/commons/GrailsApplication.html) instance
* `config` - the Grails configuration
* `request` - the current [HTTP request](http://java.sun.com/products/servlet/2.3/javadoc/javax/servlet/http/HttpServletRequest.html)
* `session` - the current [HTTP session](http://java.sun.com/products/servlet/2.3/javadoc/javax/servlet/http/HttpSession.html)
* `out` - the output [PrintStream](http://docs.oracle.com/javase/7/docs/api/java/io/PrintStream.html)

See [Script Examples](https://github.com/grails-plugins/grails-web-console/wiki/Script-Examples) for example usage.

## Keyboard Shortcuts

| Key | Command |
|---|---|
| Ctrl-Enter / ⌘-Enter | Execute |
| Ctrl-S / ⌘-S         | Save |
| Esc                  | Clear output |

## Configuration

The following configuration options are available:

| Property | Description |
|---|---|
| `grails.plugin.console.enabled`                  | Whether to enable the plugin. Default is true for the development environment, false otherwise. |
| `grails.plugin.console.baseUrl`                  | Base URL for the console controller. Can be a String or a List of Strings if having multiple URLs is desired. Default uses createLink(). |
| `grails.plugin.console.fileStore.remote.enabled` | Whether to include the remote file store functionality. Default is true. |
| `grails.plugin.console.fileStore.remote.defaultPath` | Default path when browsing remote files. Default is `/`. |
| `grails.plugin.console.layout`                   | Used to override the plugin's GSP layout. |
| `grails.plugin.console.newFileText`              | Text to display as a template for new files. Can be used to add frequently used imports, environment specific warnings, etc... Defaults to empty. |
| `grails.plugin.console.tabSize`                  | The width of a tab character. Defaults to 4. |
| `grails.plugin.console.indentWithTabs`           | Whether indents should use tabs rather than spaces. Default is false. |
| `grails.plugin.console.indentUnit`               | How many spaces a block should be indented. Default is 4. |
| `grails.plugin.console.csrfProtection.enabled`   | Whether to enable CSRF protection. Default is true. |

## Security

By default (as of v1.5.0) the console plugin is only enabled in the development environment. You can enable or disable it for any environment with
the `grails.plugin.console.enabled` config option in Config.groovy / application.groovy (Grails 3). If the plugin is enabled in non-development environments, be sure to guard access using a security plugin like Spring Security Core or Shiro. For Grails 2.x, the paths `/console/**` and `/plugins/console*/**` should be secured. For Grails 3.x, the paths `/console/**` and `/static/console/**` should be secured.

Spring Security Core example:

```groovy
grails.plugin.springsecurity.controllerAnnotations.staticRules = [
    [pattern:"/console/**",          access:['ROLE_ADMIN']],
    [pattern:"/static/console/**",   access:['ROLE_ADMIN']],
]
```

Another example restricting access to localhost IPs:

```groovy
grails.plugin.springsecurity.controllerAnnotations.staticRules = [
    [pattern:"/console/**",          access:["hasRole('ROLE_ADMIN') && (hasIpAddress('127.0.0.1') || hasIpAddress('::1'))"]],
    [pattern:"/static/console/**",   access:["hasRole('ROLE_ADMIN') && (hasIpAddress('127.0.0.1') || hasIpAddress('::1'))"]],
]
```

## Authors
* [Siegfried Puchbauer](https://github.com/ziegfried)
* [Mingfai Ma](https://github.com/mingfai)
* [Burt Beckwith](https://github.com/burtbeckwith)
* [Matt Sheehan](https://github.com/sheehan)
* [Mike Hugo](https://github.com/mjhugo)
* [Kamil Dybicz](https://github.com/kdybicz)
* [Sachin Verma](https://github.com/vsachinv)
* [James Daugherty](https://github.com/jdaugherty)
* [Scott Murphy](https://github.com/codeconsole)
* [Søren Berg Glasius](https://github.com/sbglasius)

## Development

Please see [CONTRIBUTING.md](CONTRIBUTING.md)

## Local deployment

Please see [LOCALDEPLOYMENT.md](LOCALDEPLOYMENT.md)
