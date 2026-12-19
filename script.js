/* =====================================================
   R.M.B. – SOUNDGATE
   JAVASCRIPT
   ===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    /* =================================================
       AKTUELLES JAHR
       ================================================= */

    const copyrightYear =
        document.getElementById("copyright-year");

    if (copyrightYear) {

        copyrightYear.textContent =
            new Date().getFullYear();

    }


    /* =================================================
       MUSIKPLATTFORMEN UND SOCIAL MEDIA
       ================================================= */

    const platformLinks = {

        "youtube": "",
        "youtube-music": "",
        "spotify": "",
        "amazon-music": "",
        "apple-music": "",
        "itunes": "",
        "deezer": "",
        "soundcloud": "",
        "tiktok-music": "",
        "bandcamp": "",

        "youtube-playlist": "",
        "spotify-playlist": "",

        "facebook": "",
        "instagram": "",
        "tiktok": "",
        "youtube-social": ""

    };

    document
        .querySelectorAll("[data-platform]")
        .forEach(function (button) {

            const platform = button.dataset.platform;
            const url = platformLinks[platform];

            if (url && url.startsWith("https://")) {

                button.href = url;

            }

        });


    /* =================================================
       ZUFALLSGENERATOR
       ================================================= */

    function randomBetween(min, max) {

        return Math.random() * (max - min) + min;

    }

    function randomItem(items) {

        return items[
            Math.floor(Math.random() * items.length)
        ];

    }

    function clamp(value, min, max) {

        return Math.max(min, Math.min(max, value));

    }


    /* =================================================
       FRANKFURTER SKYLINE
       DYNAMISCHE BÜROBELEUCHTUNG
       ================================================= */

    const skylineImage =
        document.getElementById("skyline-image");

    const canvas =
        document.getElementById("city-window-lights");

    const reducedMotion =
        window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!skylineImage || !canvas) {

        return;

    }

    const context =
        canvas.getContext("2d", { alpha: true });

    if (!context) {

        return;

    }


    /* =================================================
       REFERENZABMESSUNGEN
       ================================================= */

    const referenceWidth = 941;
    const referenceHeight = 1672;

    const canvasWidth = 1412;
    const canvasHeight = 2508;

    const scaleX = canvasWidth / referenceWidth;
    const scaleY = canvasHeight / referenceHeight;

    const skylineOffsetY = 580;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;


    /* =================================================
       INTERNE ANALYSE DER SKYLINE
       ================================================= */

    const sourceCanvas =
        document.createElement("canvas");

    sourceCanvas.width = canvasWidth;
    sourceCanvas.height = canvasHeight;

    const sourceContext =
        sourceCanvas.getContext("2d", {

            willReadFrequently: true

        });

    if (!sourceContext) {

        return;

    }


    /* =================================================
       FENSTERFARBEN
       ================================================= */

    const lightColors = {

        warm: [255, 221, 165],

        neutral: [220, 232, 240],

        cool: [161, 213, 244]

    };


    /* =================================================
       FENSTERREIHEN UND BÜROETAGEN

       Aufbau je Etage:

       Start-X
       Start-Y
       Ende-X
       Ende-Y
       Fensteranzahl
       Fensterhöhe
       Lichtfarbe

       Die Positionen beziehen sich auf die
       Skyline-Mastergrafik.
       ================================================= */

    const floorDefinitions = [

        // Westliche Hochhäuser

        [87, 342, 137, 350, 10, 6, "warm"],
        [87, 366, 137, 373, 10, 6, "warm"],
        [87, 384, 137, 393, 10, 6, "neutral"],
        [87, 399, 137, 406, 10, 6, "cool"],
        [87, 419, 137, 425, 10, 6, "warm"],
        [87, 433, 137, 439, 10, 6, "warm"],
        [87, 449, 137, 455, 10, 6, "warm"],

        // Zweites westliches Hochhaus

        [198, 375, 224, 380, 6, 6, "cool"],
        [198, 387, 224, 391, 6, 6, "cool"],
        [198, 399, 224, 403, 6, 6, "neutral"],
        [198, 421, 224, 425, 6, 6, "cool"],
        [198, 436, 224, 440, 6, 6, "neutral"],

        // Benachbarte Bürogebäude

        [160, 340, 183, 335, 5, 5, "warm"],
        [160, 361, 183, 356, 5, 5, "warm"],
        [160, 384, 183, 379, 5, 5, "neutral"],
        [250, 415, 291, 420, 8, 5, "warm"],
        [250, 438, 291, 443, 8, 5, "neutral"],

        // Großes mittleres Bürogebäude

        [342, 358, 407, 352, 16, 5, "warm"],
        [342, 369, 407, 363, 16, 5, "neutral"],
        [342, 380, 407, 374, 16, 5, "warm"],
        [342, 391, 407, 385, 16, 5, "neutral"],
        [342, 401, 407, 395, 16, 5, "cool"],
        [342, 410, 407, 403, 16, 5, "warm"],
        [342, 420, 407, 413, 16, 5, "warm"],
        [342, 435, 407, 429, 16, 5, "neutral"],
        [342, 447, 397, 442, 13, 5, "cool"],

        // Rechte Gebäudeseite des mittleren Hochhauses

        [414, 350, 450, 359, 8, 5, "warm"],
        [414, 370, 450, 380, 8, 5, "neutral"],
        [414, 391, 450, 401, 8, 5, "cool"],
        [414, 415, 450, 424, 8, 5, "warm"],

        // Bürogebäude zwischen den Haupttürmen

        [491, 403, 529, 411, 7, 4, "warm"],
        [491, 416, 529, 424, 7, 4, "warm"],
        [491, 430, 529, 439, 7, 4, "neutral"],
        [491, 445, 529, 454, 7, 4, "warm"],

        // Commerzbank Tower – westliche Büroseite

        [547, 211, 575, 204, 6, 5, "neutral"],
        [547, 230, 575, 221, 6, 5, "warm"],
        [547, 248, 575, 239, 6, 5, "neutral"],
        [547, 274, 575, 265, 6, 5, "warm"],
        [547, 286, 575, 277, 6, 5, "warm"],
        [547, 326, 575, 319, 6, 5, "cool"],
        [547, 340, 575, 333, 6, 5, "neutral"],
        [547, 359, 575, 351, 6, 5, "warm"],

        // Commerzbank Tower – östliche Büroseite

        [622, 280, 653, 290, 7, 5, "warm"],
        [622, 294, 653, 304, 7, 5, "neutral"],
        [622, 310, 653, 320, 7, 5, "cool"],
        [622, 344, 653, 355, 7, 5, "warm"],
        [622, 368, 653, 378, 7, 5, "neutral"],
        [622, 392, 651, 401, 6, 5, "warm"],

        // Östlicher Rundturm

        [694, 307, 738, 305, 8, 4, "warm"],
        [694, 334, 738, 332, 8, 4, "neutral"],
        [694, 355, 738, 353, 8, 4, "cool"],
        [694, 378, 738, 377, 8, 4, "warm"],
        [694, 400, 738, 399, 8, 4, "warm"],
        [694, 417, 738, 416, 8, 4, "neutral"],
        [694, 438, 738, 436, 8, 4, "cool"],

        // Weitere östliche Bürogebäude

        [755, 350, 783, 355, 5, 4, "neutral"],
        [755, 379, 783, 384, 5, 4, "warm"],
        [755, 411, 783, 416, 5, 4, "cool"],
        [820, 386, 877, 374, 10, 4, "warm"],
        [820, 411, 877, 399, 10, 4, "neutral"],
        [821, 432, 875, 420, 10, 4, "warm"],
        [818, 450, 866, 450, 9, 4, "warm"]

    ];


    /* =================================================
       VERWALTUNG DER FENSTER
       ================================================= */

    const windows = [];
    const floors = [];

    let singleWindowTimer = null;
    let floorTimer = null;

    let initialized = false;


    /* =================================================
       HELLIGKEITSANALYSE
       ================================================= */

    function luminance(r, g, b) {

        return (
            r * 0.2126 +
            g * 0.7152 +
            b * 0.0722
        );

    }


    /* =================================================
       ORIGINALFENSTER ANALYSIEREN
       ================================================= */

    function analyzeWindow(pixelData) {

        let visiblePixels = 0;
        let brightPixels = 0;
        let totalBrightness = 0;

        for (
            let i = 0;
            i < pixelData.data.length;
            i += 4
        ) {

            const alpha = pixelData.data[i + 3];

            if (alpha < 200) {

                continue;

            }

            const light = luminance(

                pixelData.data[i],
                pixelData.data[i + 1],
                pixelData.data[i + 2]

            );

            totalBrightness += light;
            visiblePixels++;

            if (light > 145) {

                brightPixels++;

            }

        }

        if (!visiblePixels) {

            return null;

        }

        return {

            valid:

                visiblePixels >
                pixelData.width *
                pixelData.height *
                0.85,

            initiallyLit:

                brightPixels / visiblePixels > 0.19,

            averageBrightness:

                totalBrightness / visiblePixels

        };

    }


    /* =================================================
       FENSTERLICHT AUSSCHALTEN
       ================================================= */

    function createDarkPatch(original) {

        const patch = new ImageData(

            original.width,
            original.height

        );

        for (
            let i = 0;
            i < original.data.length;
            i += 4
        ) {

            const light = luminance(

                original.data[i],
                original.data[i + 1],
                original.data[i + 2]

            );

            const strength = clamp(

                (light - 65) / 125,
                0,
                1

            );

            patch.data[i] = Math.round(

                original.data[i] * 0.17

            );

            patch.data[i + 1] = Math.round(

                original.data[i + 1] * 0.24

            );

            patch.data[i + 2] = Math.round(

                original.data[i + 2] * 0.38

            );

            patch.data[i + 3] = Math.round(

                original.data[i + 3] *
                strength *
                0.94

            );

        }

        return patch;

    }


    /* =================================================
       FENSTERLICHT EINSCHALTEN
       ================================================= */

    function createBrightPatch(original, color) {

        const patch = new ImageData(

            original.width,
            original.height

        );

        const intensity = randomBetween(0.65, 0.90);

        for (
            let y = 0;
            y < original.height;
            y++
        ) {

            for (
                let x = 0;
                x < original.width;
                x++
            ) {

                const i =

                    (y * original.width + x) * 4;

                const edgeX = Math.min(

                    (x + 0.5) / original.width,
                    (original.width - x - 0.5) /
                    original.width

                );

                const edgeY = Math.min(

                    (y + 0.5) / original.height,
                    (original.height - y - 0.5) /
                    original.height

                );

                const feather = clamp(

                    Math.min(edgeX, edgeY) * 5,
                    0,
                    1

                );

                const originalLight = luminance(

                    original.data[i],
                    original.data[i + 1],
                    original.data[i + 2]

                );

                const glassMask = clamp(

                    (180 - originalLight) / 135,
                    0,
                    1

                );

                const texture = clamp(

                    0.77 + originalLight / 600,
                    0.77,
                    1

                );

                patch.data[i] = Math.round(

                    color[0] * texture

                );

                patch.data[i + 1] = Math.round(

                    color[1] * texture

                );

                patch.data[i + 2] = Math.round(

                    color[2] * texture

                );

                patch.data[i + 3] = Math.round(

                    original.data[i + 3] *
                    feather *
                    glassMask *
                    intensity

                );

            }

        }

        return patch;

    }


    /* =================================================
       FENSTER AN DER SKYLINE POSITIONIEREN
       ================================================= */

    function prepareWindows() {

        windows.length = 0;
        floors.length = 0;

        sourceContext.clearRect(

            0, 0,
            canvasWidth,
            canvasHeight

        );

        sourceContext.drawImage(

            skylineImage,
            0, 0,
            canvasWidth,
            canvasHeight

        );

        floorDefinitions.forEach(function (definition) {

            const [

                startX,
                startY,
                endX,
                endY,
                count,
                height,
                colorName

            ] = definition;

            const floor = [];

            const spacing =

                Math.abs(endX - startX) /
                Math.max(1, count - 1);

            for (let n = 0; n < count; n++) {

                const position =

                    n / Math.max(1, count - 1);

                const centerX =

                    startX +
                    (endX - startX) * position;

                const centerY =

                    skylineOffsetY +
                    startY +
                    (endY - startY) * position;

                const width = Math.max(

                    2,
                    spacing * 0.70

                );

                const pixelWidth = Math.max(

                    2,
                    Math.round(width * scaleX)

                );

                const pixelHeight = Math.max(

                    2,
                    Math.round(height * scaleY)

                );

                const pixelX = Math.round(

                    (centerX - width / 2) * scaleX

                );

                const pixelY = Math.round(

                    (centerY - height / 2) * scaleY

                );

                const original =

                    sourceContext.getImageData(

                        pixelX,
                        pixelY,
                        pixelWidth,
                        pixelHeight

                    );

                const analysis =

                    analyzeWindow(original);

                if (!analysis || !analysis.valid) {

                    continue;

                }

                const item = {

                    x: pixelX,

                    y: pixelY,

                    initiallyLit:

                        analysis.initiallyLit,

                    lit:

                        analysis.initiallyLit,

                    changedAt: 0,

                    darkPatch:

                        createDarkPatch(original),

                    brightPatch:

                        createBrightPatch(

                            original,
                            lightColors[colorName]

                        )

                };

                windows.push(item);
                floor.push(item);

            }

            if (floor.length >= 4) {

                floors.push(floor);

            }

        });

    }


    /* =================================================
       AKTUALISIERUNG DER FENSTERBELEUCHTUNG
       ================================================= */

    function renderLights() {

        context.clearRect(

            0, 0,
            canvasWidth,
            canvasHeight

        );

        windows.forEach(function (item) {

            if (item.lit === item.initiallyLit) {

                return;

            }

            const patch = item.lit

                ? item.brightPatch

                : item.darkPatch;

            context.putImageData(

                patch,

                item.x,

                item.y

            );

        });

    }


    /* =================================================
       EINZELNE BÜRORÄUME
       ================================================= */

    function changeSingleWindow() {

        if (!windows.length) {

            return;

        }

        const now = Date.now();

        const available = windows.filter(

            item => now - item.changedAt > 25000

        );

        const modified = available.filter(

            item => item.lit !== item.initiallyLit

        );

        let candidates = available;

        if (

            modified.length > windows.length * 0.05 &&

            Math.random() < 0.65

        ) {

            candidates = modified;

        }

        if (!candidates.length) {

            return;

        }

        const selected = randomItem(candidates);

        selected.lit = !selected.lit;
        selected.changedAt = now;

        renderLights();

    }


    /* =================================================
       KOMPLETTE BÜROETAGEN
       ================================================= */

    function changeFloor() {

        if (!floors.length) {

            return;

        }

        const now = Date.now();

        const candidates = floors.filter(

            floor => floor.every(

                item => now - item.changedAt > 35000

            )

        );

        if (!candidates.length) {

            return;

        }

        const floor = randomItem(candidates);

        const currentlyLit = floor.filter(

            item => item.lit

        ).length;

        const modifiedCount = floor.filter(

            item => item.lit !== item.initiallyLit

        ).length;

        const restoreOriginal =

            modifiedCount > floor.length * 0.5;

        const newState =

            currentlyLit < floor.length / 2;

        floor.forEach(function (item) {

            item.lit = restoreOriginal

                ? item.initiallyLit

                : newState;

            item.changedAt = now;

        });

        renderLights();

    }


    /* =================================================
       ZEITSTEUERUNG EINZELNER BÜROS
       ================================================= */

    function scheduleSingleWindow() {

        clearTimeout(singleWindowTimer);

        if (

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        singleWindowTimer = setTimeout(

            function () {

                changeSingleWindow();

                scheduleSingleWindow();

            },

            randomBetween(4500, 13000)

        );

    }


    /* =================================================
       ZEITSTEUERUNG KOMPLETTER ETAGEN
       ================================================= */

    function scheduleFloor() {

        clearTimeout(floorTimer);

        if (

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        floorTimer = setTimeout(

            function () {

                changeFloor();

                scheduleFloor();

            },

            randomBetween(35000, 95000)

        );

    }


    /* =================================================
       ANIMATIONEN STARTEN UND PAUSIEREN
       ================================================= */

    function startAnimations() {

        if (

            !initialized ||

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        scheduleSingleWindow();
        scheduleFloor();

    }

    function stopAnimations() {

        clearTimeout(singleWindowTimer);
        clearTimeout(floorTimer);

        singleWindowTimer = null;
        floorTimer = null;

    }


    /* =================================================
       INITIALISIERUNG
       ================================================= */

    function initializeCity() {

        if (

            initialized ||

            !skylineImage.naturalWidth

        ) {

            return;

        }

        try {

            prepareWindows();

            initialized = true;

            renderLights();

            startAnimations();

        } catch (error) {

            console.warn(

                "SoundGate: Fensterbeleuchtung konnte " +
                "nicht initialisiert werden.",

                error

            );

        }

    }

    if (

        skylineImage.complete &&

        skylineImage.naturalWidth

    ) {

        initializeCity();

    } else {

        skylineImage.addEventListener(

            "load",

            initializeCity,

            { once: true }

        );

    }


    /* =================================================
       ENERGIESPAREN BEI INAKTIVEM TAB
       ================================================= */

    document.addEventListener(

        "visibilitychange",

        function () {

            if (document.hidden) {

                stopAnimations();

            } else {

                startAnimations();

            }

        }

    );


    /* =================================================
       REDUZIERTE BEWEGUNG
       ================================================= */

    reducedMotion.addEventListener(

        "change",

        function () {

            if (reducedMotion.matches) {

                stopAnimations();

                windows.forEach(function (item) {

                    item.lit = item.initiallyLit;

                });

                renderLights();

            } else {

                startAnimations();

            }

        }

    );

});
