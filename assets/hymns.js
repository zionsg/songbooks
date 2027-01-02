/**
 * Common JavaScript file for all hymnals
 *
 * Main purpose of this file is to add links to the MIDI files and play them.
 *
 * @link Used with https://github.com/zionsg/songbooks/blob/master/html/songbook.webpage.html which loads js/utils.js
 * @link https://github.com/g200kg/webaudio-tinysynth is used as it can be self-hosted without need of PCM samples
 */

(function () {
    /** @type {WebAudioTinySynth} */
    let synth = null;

    /** @type {string[]} List of songs in Hymns of Praise with MIDI files. */
    let hpMidi = [
        1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14, 16, 17, 20, 21, 22, 23, 26, 28,
        30, 31, 32, 33, 36, 37, 38, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49,
        51, 53, 55, 57, 58, 59, 60, 61, 62, 63, 65, 68,
        85, 87, 88, 93, 94, 97, 98, 100,
        146, 149, 152, 178, 185, 186,
        210, 341, 364, 366, 368, 378, 384, 436,
    ].map((val) => '' + val);

    /**
     * Check if song has MIDI file
     *
     * Using function cos a songbook may have MIDI files for every song except a few, or only have
     * MIDI files for a few songs.
     *
     * @private
     * @param {string} songbookPrefix
     * @param {string} songJsonKey
     * @returns {boolean}
     */
    function hasMidi(songbookPrefix, songJsonKey) {
        // Total of 582 songs in RHC (including the 2 new songs in 2006 reprint)
        // Total of 479 songs in TSMS, total of 105 songs in EHS
        if (['RHC', 'TSMS', 'EHS'].includes(songbookPrefix)) {
            return true;
        }

        if ('HP' === songbookPrefix) { // total 479 songs in HP (tentative cos have not indexed all songs)
            // HP is still being indexed, only some hymns have MIDI
            if (!utils.isNumber(songJsonKey)) { // front cover and back cover
                return true;
            }

            if (hpMidi.includes(songJsonKey)) {
                return true;
            }

            return false;
        }

        return false;
    }

    // Initialization
    (function init() {
        let songbook = document.querySelector('h1[data-songbook]').getAttribute('data-songbook');
        let songRows = document.querySelectorAll('tr[data-song]');
        let midiFolder = '../assets/' + songbook.toLowerCase() + '/music/';
        let midiExtension = '.mid';

        // Load library here instead of in songbook.webpage.html which may not use hymns.js
        utils.loadScript('../assets/webaudio-tinysynth/webaudio-tinysynth.js');

        for (let i = 0; i < songRows.length; i++) {
            let songRow = songRows[i];
            let song = songRow.getAttribute('data-song');
            let filename = songRow.getAttribute('data-filename');
            let midiPath = midiFolder + filename + midiExtension;

            // Skip if song has no MIDI file
            if (!hasMidi(songbook, song)) {
                continue;
            }

            let musicCol = songRow.querySelector('td:nth-child(3)');
            let currHtml = musicCol.innerHTML;
            let midiHtml = utils.sprintf( // "javascript:void(0);" prevents scroll to top after click, unlike href="#"
                '%sMIDI: <a %s href="%s">file</a> '
                    + '<a class="js-midi" href="#" data-action="play" data-file="%s">play</a> '
                    + '<a class="js-midi" href="#" data-action="stop">stop</a>',
                currHtml ? '<br><br>' : '',
                'target="_blank" rel="noopener"',
                midiPath,
                midiPath
            );

            musicCol.innerHTML = currHtml + midiHtml;
        }

        document.querySelectorAll('a.js-midi').forEach((link) => {
            link.addEventListener('click', async (event) => {
                event.preventDefault();

                let action = link.getAttribute('data-action');
                let file = link.getAttribute('data-file');

                // This creates AudioContext which requires a user gesture to start, hence instantiate on click
                if (null === synth) {
                    synth = new WebAudioTinySynth({ voices:64 });
                    await synth.ready();
                }

                synth.loadMIDIUrl('test.mid');
                await synth.ready();

                if ('stop' === action) {
                    synth.stopMIDI();
                } else if ('play' === action) {
                    synth.loadMIDIUrl(file);
                    await synth.ready();

                    synth.playMIDI();
                }
            });
        });
    })();
})();
