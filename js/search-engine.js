(function (root, factory) {
    var common = typeof module === "object" && module.exports;
    var api = factory(common ? require("./search-aliases.js") : root.BvnSearchAliases, common ? require("./api-concepts.js") : root.BvnApiConcepts);
    if (common) module.exports = api;
    else root.BvnSearchEngine = api;
}(typeof globalThis !== "undefined" ? globalThis : this, function (aliases, concepts) {
    "use strict";
    var cached = new WeakMap();
    var segmenter = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("zh-CN", {granularity: "word"}) : null;
    function segments(value) {
        return segmenter ? Array.from(segmenter.segment(String(value))).filter(function (s) {return s.isWordLike;}).map(function (s) {return normalize(s.segment);}) : tokenize(value).filter(function (s) {return s.length >= 2;});
    }
    function normalize(value) {return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();}
    function plain(value) {
        return String(value || "").replace(/<\/?(?:div|p|section|aside|h[1-6]|a|span|button|table|thead|tbody|tr|th|td|ul|ol|li|strong|small|br|details|summary|code)\b[^>]*>/gi, " ");
    }
    function tokenize(value) {
        var words = String(value).replace(/([a-z0-9])([A-Z])/g, "$1 $2").match(/[A-Za-z0-9_$]+|[\u3400-\u9fff]+/g) || [], result = [];
        words.forEach(function (word) {
            if (/^[\u3400-\u9fff]+$/.test(word)) {
                for (var i=0;i<word.length;i++) {result.push(word[i]);if (i+1<word.length) result.push(word.slice(i,i+2));}
            } else result.push(normalize(word).replace(/^\$+/, ""));
        });
        return Array.from(new Set(result));
    }
    function escape(value) {return String(value).replace(/[&<>"']/g,function (s) {return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s];});}
    function near(a,b) {
        if (Math.abs(a.length-b.length)>1 || a.length<5 || b.length<5) return false;
        var i=0,j=0,changes=0;
        while (i<a.length && j<b.length) {
            if (a[i]===b[j]) {i++;j++;continue;}
            if (++changes>1) return false;
            if (a.length>=b.length) i++;
            if (b.length>=a.length) j++;
        }
        return changes+(i<a.length || j<b.length ? 1 : 0)<=1;
    }
    function record(post) {
        if (!cached.has(post)) {
            var title=normalize(post.title).replace(/^3\.\d+(?:开发)?\s*增加\s*/, "");
            cached.set(post,{title:title,body:normalize(plain(post.body)),titleWords:tokenize(post.title),words:tokenize(plain(post.body).slice(0,12000))});
        }
        return cached.get(post);
    }
    function match(word, data) {
        var normalized=normalize(word), score=0;
        if (data.title===normalized) return 120;
        if (data.title.startsWith(normalized)) score=80;
        if (data.titleWords.includes(normalized)) score=Math.max(score,60);
        if (data.titleWords.some(function (w) {return normalized.length>=3 && w.startsWith(normalized);})) score=Math.max(score,40);
        if (data.title.includes(normalized)) score=Math.max(score,30);
        if (data.body.includes(normalized)) score=Math.max(score,10);
        if (score) return score;
        if (/^[a-z_$][a-z0-9_$]{4,}$/.test(normalized) && data.titleWords.concat([data.title]).some(function (w) {return near(normalized,w);})) return 15;
        var tokens=segments(word).filter(function (w) {return w.length >= 2;});
        if (tokens.length>1 && tokens.every(function (w) {return data.body.includes(w) || data.title.includes(w);})) return 5;
        return 0;
    }
    function search(posts, query, pagePaths) {
        var order = pagePaths ? new Map(pagePaths.map(function (path, i) {return [path, i];})) : null;
        function pageOrder(url) {return order ? order.get(String(url).split("?")[0].replace(/^#/, "")) : 0;}
        query=String(query || "").trim();
        if (!query || query.length>200) return [];
        var terms=query.split(/[\s，,\\/]+/).filter(function (s) {return s && !/^(?:代码|接口|用法|怎么用|如何使用)$/.test(s);});
        terms=terms.map(function (s) {return s.replace(/^(?:怎么|如何)?(?:设置|开启|关闭)(?=.{2})/, "");});
        if (!terms.length) return [];
        var groups=terms.map(function (term) {return aliases ? aliases.expand([term]) : [term];});
        var capabilities=concepts ? terms.flatMap(function (term) {return concepts.find(term);}) : [];
        return posts.filter(function (p) {return p.title && (!order || pageOrder(p.slug) !== undefined);}).map(function (post) {
            var data=record(post), scores=groups.map(function (group) {return Math.max.apply(null,group.map(function (word) {return match(word,data);}));});
            if (scores.some(function (score) {return !score;})) return null;
            var score=scores.reduce(function (a,b) {return a+b;},0);
            if (normalize(post.title)===normalize(query)) score+=1000;
            if (capabilities.some(function (entry) {return entry.members.some(function (name) {return normalize(name)===data.title;});})) score+=200;
            var body=plain(post.body).replace(/\s+/g, " "), at=-1;
            groups.flat().some(function (word) {at=normalize(body).indexOf(normalize(word));return at>=0;});
            var start=Math.max(0,at-25), content=escape(body.slice(start,start+170));
            // Only escaped source text is highlighted, never aliases injected into a description
            groups.flat().sort(function (a,b) {return b.length-a.length;}).some(function (word) {
                var safe=escape(word);if (!safe || !content.toLowerCase().includes(safe.toLowerCase())) return false;
                content=content.replace(new RegExp(safe.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi"),'<em class="search-keyword">$&</em>');return true;
            });
            return {title:escape(post.title),content:content,url:post.slug || "",score:score};
        }).filter(Boolean).sort(function (a,b) {return pageOrder(a.url)-pageOrder(b.url) || b.score-a.score;}).slice(0,100);
    }
    return {search:search,tokenize:tokenize};
}));
