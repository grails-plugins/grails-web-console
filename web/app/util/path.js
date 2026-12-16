export const Path = {

    getTokens(path) {
        return this.getNormalized(path).split('/');
    },

    getNormalized(path) {
        path = path.replace(/^\s+|\s+$/gm, ''); // trim
        if (path.slice(-1) === '/') {
            path = path.slice(0, -1);
        }
        return path;
    },

    getParent(path) {
        const tokens = this.getTokens(path);
        let parent = null;
        if (tokens.length > 1) {
            parent = tokens.slice(0, tokens.length - 1).join('/') + '/';
        }
        return parent;
    },

    hasParent(path) {
        return !!this.getParent(path);
    },

    getCurrentDir(path) {
        const tokens = this.getTokens(path);
        return tokens[tokens.length - 1];
    },
};
