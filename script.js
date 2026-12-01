
function makeKnowledgeMC(sent, allSentences, ctx) {
    var answer = sent.trim();

    if (answer.length > 260) {
        answer = answer.slice(0, 257).replace(/\s+\S*$/, '') + '...';
    }

    var alternatives = allSentences
        .filter(function (item) { return item !== sent; })
        .map(function (item) { return item.trim(); })
        .filter(function (item) {
            return item.length >= 25 && item.length <= 300;
        });

    if (alternatives.length < 3) return null;

    if (ctx.diff === 'Hard') {
        alternatives = alternatives.map(function (item) {
            return {
                text: item,
                distance: Math.abs(item.length - answer.length)
            };
        }).sort(function (a, b) {
            return a.distance - b.distance;
        }).slice(0, 12).map(function (item) {
            return item.text;
        });
    } else if (ctx.diff === 'Medium') {
        alternatives = alternatives.filter(function (item) {
            return Math.abs(item.length - answer.length) <=
                Math.max(100, answer.length);
        });

        if (alternatives.length < 3) {
            alternatives = allSentences.filter(function (item) {
                return item !== sent;
            });
        }
    } else {
        alternatives = shuffle(alternatives);
    }

    var options = shuffle(
        [answer].concat(shuffle(alternatives).slice(0, 3))
    );

    if (new Set(options.map(function (item) {
        return item.toLowerCase();
    })).size !== 4) return null;

    return {
        type: 'mc',
        text: ctx.diff === 'Easy'
            ? 'According to the lesson, which statement is correct?'
            : ctx.diff === 'Hard'
                ? 'Which statement most accurately represents the concept discussed in the lesson?'
                : 'Which statement best explains the lesson?',
        options: options,
        correct: options.indexOf(answer),
        explain: 'This statement is supported by the lesson material: ' + sent
    };
}
