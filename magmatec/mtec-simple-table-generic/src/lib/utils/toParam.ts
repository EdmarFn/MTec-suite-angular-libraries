// esta função vem do jquery-param

// tslint:disable:no-var-keyword
export function toParam(a) {
    const s = [];
    // tslint:disable-next-line:only-arrow-functions
    const add = function(k, v) {
        v = typeof v === 'function' ? v() : v;
        v = v === null ? '' : v === undefined ? '' : v;
        s[s.length] = encodeURIComponent(k) + '=' + encodeURIComponent(v);
    };
    // tslint:disable-next-line:only-arrow-functions
    const buildParams = function(prefix, obj) {
        var i;
        var len;
        var key;

        if (prefix) {
            if (Array.isArray(obj)) {
                for (i = 0, len = obj.length; i < len; i++) {
                    buildParams(
                        prefix + '[' + (typeof obj[i] === 'object' && obj[i] ? i : '') + ']',
                        obj[i]
                    );
                }
            } else if (Object.prototype.toString.call(obj) === '[object Object]') {
                // tslint:disable-next-line:forin
                for (key in obj) {
                    buildParams(prefix + '[' + key + ']', obj[key]);
                }
            } else {
                add(prefix, obj);
            }
        } else if (Array.isArray(obj)) {
            for (i = 0, len = obj.length; i < len; i++) {
                add(obj[i].name, obj[i].value);
            }
        } else {
            // tslint:disable-next-line:forin
            for (key in obj) {
                buildParams(key, obj[key]);
            }
        }
        return s;
    };

    return buildParams('', a).join('&');
}
