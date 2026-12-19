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
       ALLGEMEINE EINSTELLUNGEN
       ================================================= */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    function randomBetween(min, max) {

        return Math.random() * (max - min) + min;

    }

    function randomItem(items) {

        return items[
            Math.floor(Math.random() * items.length)
        ];

    }

    function clamp(value, min, max) {

        return Math.max(
            min,
            Math.min(max, value)
        );

    }


    /* =================================================
       DIREKTE R.M.B. KÜNSTLERLINKS
       ================================================= */

    const platformLinks = {

        "facebook":
            "https://www.facebook.com/profile.php?id=61573345348508",

        "tiktok":
            "https://www.tiktok.com/@r.m.b2240",

        "instagram":
            "https://instagram.com/ronny.m.b",

        "youtube-social":
            "https://youtube.com/@r1xlmb",

        "youtube":
            "https://youtube.com/channel/UCnSoQAhL4tsvkq_j8N7UATw",

        "spotify":
            "https://open.spotify.com/artist/6dj271I9iX2SNRuQ5QL2iV",

        "amazon-music":
            "https://music.amazon.de/artists/B0GTWVM9XX/r-m-b?marketplaceId=A1PA6795UKMFR9&musicTerritory=DE",

        "soundcloud":
            "https://soundcloud.com/ronny-bausys",

        "kibeats":
            "https://kibeats.com/artist/371/rmb",

        "apple-music":
            "https://music.apple.com/de/artist/r-m-b/1886133179",

        "itunes":
            "https://itunes.apple.com/de/artist/r-m-b/id1886133179"

    };

    document
        .querySelectorAll("[data-platform]")
        .forEach(function (button) {

            const url =
                platformLinks[button.dataset.platform];

            if (!url) {
                return;
            }

            button.href = url;

            button.target = "_blank";

            button.rel = "noopener noreferrer";

            button.removeAttribute("aria-disabled");

            button.removeAttribute("role");

        });


    /* =================================================
       SOUNDGATE – PLAYLISTS
       ================================================= */

    const playlists = {

        youtube: {

            id: "PLQjsa7gzDLGg",

            url:
                "https://youtube.com/playlist?list=PLQjsa7gzDLGg"

        },

        spotify: {

            id: "4zhrYDbNuLSR6iaGz1DsRV",

            url:
                "https://open.spotify.com/playlist/4zhrYDbNuLSR6iaGz1DsRV"

        }

    };


    /* =================================================
       ERGÄNZENDE FORMATIERUNG
       ================================================= */

    const additionalStyles =
        document.createElement("style");

    additionalStyles.textContent = `

        #featured-release {

            display: flex;

            flex-direction: column;

            gap: 5px;

        }

        #diamond-sparkle.is-dynamic > img,

        #diamond-sparkle.is-dynamic::before,

        #diamond-sparkle.is-dynamic::after {

            animation: none;

            opacity: 0;

        }

        #diamond-sparkle.is-dynamic
        .diamond-reflection {

            transition:

                opacity 1.65s ease-in-out,

                transform 1.65s ease-in-out;

        }

        @media (orientation: portrait) {

            @supports (height: 100svh) {

                .soundgate-container {

                    --gate-width:
                        min(91vw, 45svh, 520px);

                    --button-height:
                        clamp(34px, 4.9svh, 55px);

                    --logo-height:
                        clamp(65px, 10.5svh, 125px);

                    --section-gap:
                        clamp(4px, 0.75svh, 8px);

                    width: var(--gate-width);

                }

            }

        }

        @media (prefers-reduced-motion: reduce) {

            #diamond-sparkle.is-dynamic
            .diamond-reflection {

                opacity: 0 !important;

                transition: none !important;

            }

        }

    `;

    document.head.appendChild(additionalStyles);


    /* =================================================
       TASTENBELEUCHTUNG
       ================================================= */

    const lightButtons = Array.from(

        document.querySelectorAll(
            ".navigation-button, .social-button"
        )

    );

    const navigationDelay = 1000;

    let activeButton = null;

    let navigationTimer = null;

    let navigationPending = false;


    /* =================================================
       TASTEN IDENTIFIZIEREN
       ================================================= */

    function getButtonKey(button) {

        if (button.dataset.platform) {

            return button.dataset.platform;

        }

        if (button.classList.contains(
            "player-playlist-link"
        )) {

            return "playlist";

        }

        return "official-website";

    }


    /* =================================================
       ALLE TASTEN AUSSCHALTEN
       ================================================= */

    function deactivateAllButtons() {

        lightButtons.forEach(function (button) {

            button.classList.remove("is-active");

        });

        activeButton = null;

    }


    /* =================================================
       AUSGEWÄHLTE TASTE EINSCHALTEN
       ================================================= */

    function activateButton(button, remember = true) {

        if (!button) {
            return;
        }

        deactivateAllButtons();

        button.classList.add("is-active");

        activeButton = button;

        if (remember) {

            try {

                history.replaceState(

                    {

                        ...history.state,

                        soundgateActiveButton:
                            getButtonKey(button)

                    },

                    ""

                );

            } catch (error) {

                console.warn(
                    "SoundGate: Tastenzustand nicht gespeichert.",
                    error
                );

            }

        }

    }


    /* =================================================
       TASTENZUSTAND WIEDERHERSTELLEN
       ================================================= */

    function restoreActiveButton() {

        deactivateAllButtons();

        const savedButton =
            history.state?.soundgateActiveButton;

        if (!savedButton) {
            return;
        }

        const button = lightButtons.find(

            item => getButtonKey(item) === savedButton

        );

        if (button) {

            activateButton(button, false);

        }

    }


    /* =================================================
       VERLINKUNG MIT ZEITVERZÖGERUNG
       ================================================= */

    function registerDelayedNavigation(button) {

        button.addEventListener("click", function (event) {

            if (

                event.metaKey ||

                event.ctrlKey ||

                event.shiftKey ||

                event.altKey

            ) {

                return;

            }

            if (
                button.getAttribute("aria-disabled") === "true"
            ) {

                event.preventDefault();

                return;

            }

            const destination = button.href;

            if (!destination) {
                return;
            }

            event.preventDefault();

            clearTimeout(navigationTimer);

            navigationPending = true;

            activateButton(button);

            navigationTimer = window.setTimeout(

                function () {

                    if (!navigationPending) {
                        return;
                    }

                    navigationPending = false;

                    navigationTimer = null;

                    window.location.assign(destination);

                },

                navigationDelay

            );

        });

    }

    lightButtons.forEach(
        registerDelayedNavigation
    );

    deactivateAllButtons();


    /* =================================================
       RÜCKKEHR ZUM SOUNDGATE
       ================================================= */

    window.addEventListener("pageshow", function (event) {

        if (event.persisted) {

            clearTimeout(navigationTimer);

            navigationTimer = null;

            navigationPending = false;

            restoreActiveButton();

        }

    });

    window.addEventListener("pagehide", function () {

        clearTimeout(navigationTimer);

        navigationTimer = null;

        navigationPending = false;

    });


    /* =================================================
       OFFIZIELLE YOUTUBE- UND SPOTIFY-PLAYER
       ================================================= */

    function initializePlaylistPlayer() {

        const releaseSection =
            document.getElementById("featured-release");

        const youtubeFrame =
            document.getElementById("featured-video");

        if (!releaseSection || !youtubeFrame) {
            return;
        }

        const videoContainer =
            youtubeFrame.parentElement;

        let currentMode = "youtube";

        let youtubePlayer = null;

        let youtubeReady = false;


        /* =============================================
           YOUTUBE-PLAYLIST
           ============================================= */

        const youtubeParameters = new URLSearchParams({

            list: playlists.youtube.id,

            enablejsapi: "1",

            autoplay: "0",

            playsinline: "1",

            controls: "1",

            rel: "0"

        });

        if (

            window.location.protocol === "https:" ||

            window.location.protocol === "http:"

        ) {

            youtubeParameters.set(

                "origin",

                window.location.origin

            );

        }

        const youtubeEmbedURL =
            "https://www.youtube-nocookie.com/embed/videoseries?" +
            youtubeParameters.toString();

        if (youtubeFrame.src !== youtubeEmbedURL) {

            youtubeFrame.src = youtubeEmbedURL;

        }

        youtubeFrame.title =
            "R.M.B. – YouTube Playlist";


        /* =============================================
           SPOTIFY-PLAYLIST
           ============================================= */

        const spotifyFrame =
            document.createElement("iframe");

        spotifyFrame.id =
            "spotify-playlist-frame";

        spotifyFrame.title =
            "R.M.B. – Spotify Playlist";

        spotifyFrame.allow =
            "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";

        spotifyFrame.allowFullscreen = true;

        spotifyFrame.loading = "lazy";

        spotifyFrame.hidden = true;

        videoContainer.appendChild(spotifyFrame);

        const spotifyEmbedURL =
            "https://open.spotify.com/embed/playlist/" +
            playlists.spotify.id +
            "?theme=0";


        /* =============================================
           PLAYER-STEUERUNG
           ============================================= */

        const toolbar =
            document.createElement("div");

        toolbar.className = "player-toolbar";

        toolbar.setAttribute(
            "aria-label",
            "Playlist-Steuerung"
        );

        function createControl(text, label) {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "player-control";

            button.textContent = text;

            button.setAttribute(
                "aria-label",
                label
            );

            return button;

        }

        const youtubeButton = createControl(

            "YouTube",

            "YouTube Playlist auswählen"

        );

        const spotifyButton = createControl(

            "Spotify",

            "Spotify Playlist auswählen"

        );

        youtubeButton.classList.add(
            "player-mode-button"
        );

        spotifyButton.classList.add(
            "player-mode-button"
        );

        const previousButton = createControl(

            "‹",

            "Vorheriger YouTube-Titel"

        );

        const nextButton = createControl(

            "›",

            "Nächster YouTube-Titel"

        );

        previousButton.classList.add("player-skip");

        nextButton.classList.add("player-skip");

        const playlistLink =
            document.createElement("a");

        playlistLink.className =
            "player-control player-playlist-link";

        playlistLink.textContent = "Playlist";

        playlistLink.href =
            playlists.youtube.url;

        playlistLink.target = "_blank";

        playlistLink.rel =
            "noopener noreferrer";

        toolbar.append(

            youtubeButton,

            spotifyButton,

            previousButton,

            nextButton,

            playlistLink

        );

        releaseSection.appendChild(toolbar);

        lightButtons.push(playlistLink);

        registerDelayedNavigation(playlistLink);


        /* =============================================
           PLAYER-TASTENBELEUCHTUNG
           ============================================= */

        function updatePlayerControls() {

            youtubeButton.classList.toggle(

                "is-active",

                currentMode === "youtube"

            );

            spotifyButton.classList.toggle(

                "is-active",

                currentMode === "spotify"

            );

            youtubeButton.setAttribute(

                "aria-pressed",

                currentMode === "youtube"
                    ? "true"
                    : "false"

            );

            spotifyButton.setAttribute(

                "aria-pressed",

                currentMode === "spotify"
                    ? "true"
                    : "false"

            );

            previousButton.disabled =

                currentMode !== "youtube" ||

                !youtubeReady;

            nextButton.disabled =

                currentMode !== "youtube" ||

                !youtubeReady;

            playlistLink.href =
                playlists[currentMode].url;

        }


        /* =============================================
           PLAYER WECHSELN
           ============================================= */

        function switchPlayer(mode) {

            if (mode === currentMode) {
                return;
            }

            currentMode = mode;

            updatePlayerControls();

            if (mode === "spotify") {

                if (youtubeReady && youtubePlayer) {

                    youtubePlayer.pauseVideo();

                } else {

                    youtubeFrame.src = youtubeEmbedURL;

                }

                youtubeFrame.hidden = true;

                spotifyFrame.hidden = false;

                spotifyFrame.src = spotifyEmbedURL;

            } else {

                spotifyFrame.hidden = true;

                spotifyFrame.removeAttribute("src");

                youtubeFrame.hidden = false;

            }

        }

        youtubeButton.addEventListener(

            "click",

            function () {

                switchPlayer("youtube");

            }

        );

        spotifyButton.addEventListener(

            "click",

            function () {

                switchPlayer("spotify");

            }

        );


        /* =============================================
           VORHERIGER YOUTUBE-TITEL
           ============================================= */

        previousButton.addEventListener(

            "click",

            function () {

                if (

                    youtubeReady &&

                    youtubePlayer &&

                    currentMode === "youtube"

                ) {

                    youtubePlayer.previousVideo();

                }

            }

        );


        /* =============================================
           NÄCHSTER YOUTUBE-TITEL
           ============================================= */

        nextButton.addEventListener(

            "click",

            function () {

                if (

                    youtubeReady &&

                    youtubePlayer &&

                    currentMode === "youtube"

                ) {

                    youtubePlayer.nextVideo();

                }

            }

        );


        /* =============================================
           OFFIZIELLE YOUTUBE IFRAME API
           ============================================= */

        function connectYouTubeAPI() {

            if (

                !window.YT ||

                !window.YT.Player ||

                youtubePlayer

            ) {

                return;

            }

            youtubePlayer = new window.YT.Player(

                "featured-video",

                {

                    events: {

                        onReady: function () {

                            youtubeReady = true;

                            if (currentMode !== "youtube") {

                                youtubePlayer.pauseVideo();

                            }

                            updatePlayerControls();

                        },

                        onError: function () {

                            youtubeReady = false;

                            updatePlayerControls();

                        }

                    }

                }

            );

        }

        if (window.YT && window.YT.Player) {

            connectYouTubeAPI();

        } else {

            window.onYouTubeIframeAPIReady =
                connectYouTubeAPI;

            const apiScript =
                document.createElement("script");

            apiScript.src =
                "https://www.youtube.com/iframe_api";

            apiScript.async = true;

            document.head.appendChild(apiScript);

        }

        updatePlayerControls();

    }

    initializePlaylistPlayer();

    restoreActiveButton();


    /* =================================================
       R.M.B. DIAMANT
       DYNAMISCHE LICHTBRECHUNG
       ================================================= */

    const diamondContainer =
        document.getElementById("diamond-sparkle");

    let diamondTimer = null;

    let diamondGeneration = 0;

    let diamondIndex = 0;

    let diamondActiveIndex = -1;

    const diamondReflections = [];


    /* =================================================
       DIAMANTFACETTEN
       ================================================= */

    const diamondFacets = [

        { x: 34.0, y: 21.0, size: 16 },

        { x: 40.0, y: 12.0, size: 19 },

        { x: 46.5, y: 7.5, size: 18 },

        { x: 51.0, y: 10.0, size: 21 },

        { x: 56.0, y: 17.0, size: 19 },

        { x: 62.0, y: 22.0, size: 20 },

        { x: 67.0, y: 20.0, size: 16 },

        { x: 60.0, y: 29.0, size: 18 },

        { x: 55.0, y: 36.0, size: 16 },

        { x: 50.5, y: 47.0, size: 17 },

        { x: 46.0, y: 36.0, size: 17 },

        { x: 41.0, y: 29.0, size: 18 }

    ];


    /* =================================================
       REFLEXE VORBEREITEN
       ================================================= */

    if (diamondContainer) {

        diamondContainer.classList.add(
            "is-dynamic"
        );

        for (let i = 0; i < 2; i++) {

            const reflection =
                document.createElement("span");

            reflection.className =
                "diamond-reflection";

            reflection.setAttribute(
                "aria-hidden",
                "true"
            );

            diamondContainer.appendChild(reflection);

            diamondReflections.push(reflection);

        }

    }


    /* =================================================
       DIAMANTREFLEX POSITIONIEREN
       ================================================= */

    function positionDiamondReflection(
        reflection,
        facet
    ) {

        reflection.style.setProperty(

            "--reflection-x",

            `${facet.x}%`

        );

        reflection.style.setProperty(

            "--reflection-y",

            `${facet.y}%`

        );

        reflection.style.setProperty(

            "--reflection-size",

            `${facet.size}%`

        );

        reflection.style.setProperty(

            "--reflection-intensity",

            randomBetween(0.82, 1.0).toFixed(2)

        );

    }


    /* =================================================
       WANDERNDE LICHTBRECHUNG
       ================================================= */

    function changeDiamondReflection() {

        if (

            !diamondContainer ||

            !diamondReflections.length ||

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        const generation = diamondGeneration;

        const previousIndex = diamondActiveIndex;

        const nextIndex =

            previousIndex < 0

                ? 0

                : (previousIndex + 1) %
                    diamondReflections.length;

        const reflection =
            diamondReflections[nextIndex];

        const facet =
            diamondFacets[diamondIndex];

        reflection.classList.remove(
            "is-illuminated"
        );

        positionDiamondReflection(

            reflection,

            facet

        );

        if (previousIndex >= 0) {

            diamondReflections[previousIndex]
                .classList.remove("is-illuminated");

        }

        requestAnimationFrame(function () {

            requestAnimationFrame(function () {

                if (

                    generation !== diamondGeneration ||

                    document.hidden ||

                    reducedMotion.matches

                ) {

                    return;

                }

                reflection.classList.add(
                    "is-illuminated"
                );

            });

        });

        diamondActiveIndex = nextIndex;

        diamondIndex =

            (diamondIndex + 1) %

            diamondFacets.length;

        diamondTimer = window.setTimeout(

            changeDiamondReflection,

            randomBetween(2300, 3200)

        );

    }


    /* =================================================
       DIAMANTANIMATION STARTEN
       ================================================= */

    function startDiamondAnimation() {

        if (

            !diamondContainer ||

            diamondTimer !== null ||

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        diamondTimer = window.setTimeout(

            changeDiamondReflection,

            700

        );

    }


    /* =================================================
       DIAMANTANIMATION PAUSIEREN
       ================================================= */

    function stopDiamondAnimation() {

        clearTimeout(diamondTimer);

        diamondTimer = null;

        diamondGeneration++;

        diamondActiveIndex = -1;

        diamondReflections.forEach(function (reflection) {

            reflection.classList.remove(
                "is-illuminated"
            );

        });

    }

    startDiamondAnimation();

    document.addEventListener(
        "visibilitychange",
        function () {

            if (document.hidden) {

                stopDiamondAnimation();

            } else {

                startDiamondAnimation();

            }

        }
    );

    window.addEventListener(
        "pagehide",
        stopDiamondAnimation
    );

    window.addEventListener(
        "pageshow",
        startDiamondAnimation
    );

    function handleDiamondReducedMotion() {

        if (reducedMotion.matches) {

            stopDiamondAnimation();

        } else {

            startDiamondAnimation();

        }

    }

    if (reducedMotion.addEventListener) {

        reducedMotion.addEventListener(

            "change",

            handleDiamondReducedMotion

        );

    } else if (reducedMotion.addListener) {

        reducedMotion.addListener(
            handleDiamondReducedMotion
        );

    }


    /* =================================================
       FRANKFURTER SKYLINE
       DYNAMISCHE BÜROBELEUCHTUNG
       ================================================= */

    const skylineImage =
        document.getElementById("skyline-image");

    const canvas =
        document.getElementById("city-window-lights");

    if (!skylineImage || !canvas) {
        return;
    }

    const context = canvas.getContext("2d", {

        alpha: true

    });

    if (!context) {
        return;
    }


    /* =================================================
       EINSTELLUNGEN DER FENSTERBELEUCHTUNG
       ================================================= */

    const cityLighting = {

        singleWindowDelayMin: 1500,

        singleWindowDelayMax: 3000,

        singleWindowCountMin: 5,

        singleWindowCountMax: 8,

        singleWindowHoldTime: 6500,

        floorDelayMin: 8000,

        floorDelayMax: 15000,

        floorHoldTime: 12000,

        maximumChangedRatio: 0.22,

        darkWindowIntensity: 1.0,

        brightWindowIntensity: 1.0

    };


    /* =================================================
       REFERENZABMESSUNGEN
       ================================================= */

    const referenceWidth = 941;

    const referenceHeight = 1672;

    const canvasWidth = 1412;

    const canvasHeight = 2508;

    const scaleX =
        canvasWidth / referenceWidth;

    const scaleY =
        canvasHeight / referenceHeight;

    const skylineOffsetY = 580;

    canvas.width = canvasWidth;

    canvas.height = canvasHeight;


    /* =================================================
       ANALYSE DER ORIGINALGRAFIK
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
       NATÜRLICHE LICHTFARBEN
       ================================================= */

    const lightColors = {

        warm: [255, 229, 179],

        neutral: [235, 244, 255],

        cool: [185, 225, 255]

    };


    /* =================================================
       DEFINIERTE BÜROFENSTER UND ETAGEN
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


        // Mittleres großes Bürogebäude

        [342, 358, 407, 352, 16, 5, "warm"],
        [342, 369, 407, 363, 16, 5, "neutral"],
        [342, 380, 407, 374, 16, 5, "warm"],
        [342, 391, 407, 385, 16, 5, "neutral"],
        [342, 401, 407, 395, 16, 5, "cool"],
        [342, 410, 407, 403, 16, 5, "warm"],
        [342, 420, 407, 413, 16, 5, "warm"],
        [342, 435, 407, 429, 16, 5, "neutral"],
        [342, 447, 397, 442, 13, 5, "cool"],


        // Rechte Gebäudeseite

        [414, 350, 450, 359, 8, 5, "warm"],
        [414, 370, 450, 380, 8, 5, "neutral"],
        [414, 391, 450, 401, 8, 5, "cool"],
        [414, 415, 450, 424, 8, 5, "warm"],


        // Gebäude zwischen den Haupttürmen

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

    let initializationScheduled = false;

    let visibilityCache = null;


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

    function analyzeWindow(pixelData) {

        let visiblePixels = 0;

        let brightPixels = 0;

        for (

            let i = 0;

            i < pixelData.data.length;

            i += 4

        ) {

            if (pixelData.data[i + 3] < 200) {

                continue;

            }

            visiblePixels++;

            const light = luminance(

                pixelData.data[i],

                pixelData.data[i + 1],

                pixelData.data[i + 2]

            );

            if (light > 115) {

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

                brightPixels / visiblePixels > 0.15

        };

    }


    /* =================================================
       BÜROLICHT AUSSCHALTEN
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

                (light - 28) / 85,

                0,

                1

            );

            patch.data[i] = Math.round(

                original.data[i] * 0.06

            );

            patch.data[i + 1] = Math.round(

                original.data[i + 1] * 0.11

            );

            patch.data[i + 2] = Math.round(

                original.data[i + 2] * 0.19

            );

            patch.data[i + 3] = Math.round(

                original.data[i + 3] *

                strength *

                cityLighting.darkWindowIntensity

            );

        }

        return patch;

    }


    /* =================================================
       BÜROLICHT EINSCHALTEN
       ================================================= */

    function createBrightPatch(original, color) {

        const patch = new ImageData(

            original.width,

            original.height

        );

        const intensity =
            randomBetween(0.94, 1.0);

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

                    Math.min(edgeX, edgeY) * 9,

                    0,

                    1

                );

                const originalLight = luminance(

                    original.data[i],

                    original.data[i + 1],

                    original.data[i + 2]

                );

                const glassMask = clamp(

                    (230 - originalLight) / 110,

                    0,

                    1

                );

                const texture = clamp(

                    0.90 + originalLight / 650,

                    0.90,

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

                    intensity *

                    cityLighting.brightWindowIntensity

                );

            }

        }

        return patch;

    }


    /* =================================================
       BÜROFENSTER POSITIONIEREN
       ================================================= */

    function prepareWindows() {

        windows.length = 0;

        floors.length = 0;

        sourceContext.clearRect(

            0,

            0,

            canvasWidth,

            canvasHeight

        );

        sourceContext.drawImage(

            skylineImage,

            0,

            0,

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

                    spacing * 0.78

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

                    width: pixelWidth,

                    height: pixelHeight,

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
       SICHTBARKEITSBERECHNUNG OPTIMIEREN
       ================================================= */

    function updateVisibilityCache() {

        const bounds =
            canvas.getBoundingClientRect();

        const landscape = window.matchMedia(

            "(orientation: landscape) and (min-width: 768px)"

        ).matches;

        const coveringElements =
            document.querySelectorAll(

                ".navigation-button, " +

                ".video-container, " +

                ".social-button, " +

                "#logo-container, " +

                ".soundgate-slogan, " +

                ".player-toolbar, " +

                ".soundgate-footer"

            );

        const coveringRects = Array.from(

            coveringElements,

            element => element.getBoundingClientRect()

        ).filter(

            rect => rect.width > 0 && rect.height > 0

        );

        visibilityCache = {

            bounds,

            landscape,

            coveringRects,

            viewportWidth:
                window.innerWidth,

            viewportHeight:
                window.innerHeight

        };

    }


    /* =================================================
       FREIE SICHT AUF DIE SKYLINE ERMITTELN
       ================================================= */

    function isWindowVisible(item) {

        if (!visibilityCache) {

            updateVisibilityCache();

        }

        const {

            bounds,

            landscape,

            coveringRects,

            viewportWidth,

            viewportHeight

        } = visibilityCache;

        const relativeX =

            (item.x + item.width / 2) /

            canvasWidth;

        const relativeY =

            (item.y + item.height / 2) /

            canvasHeight;

        const centerX =

            bounds.left +

            relativeX * bounds.width;

        const centerY =

            bounds.top +

            relativeY * bounds.height;

        if (

            centerX < 3 ||

            centerX > viewportWidth - 3 ||

            centerY < 3 ||

            centerY > viewportHeight - 3

        ) {

            return false;

        }

        if (

            landscape &&

            (

                relativeX < 0.075 ||

                relativeX > 0.925

            )

        ) {

            return false;

        }

        for (const rect of coveringRects) {

            if (

                centerX >= rect.left - 3 &&

                centerX <= rect.right + 3 &&

                centerY >= rect.top - 3 &&

                centerY <= rect.bottom + 3

            ) {

                return false;

            }

        }

        return true;

    }


    /* =================================================
       SICHTBARKEIT BEI FORMATWECHSEL
       ================================================= */

    window.addEventListener("resize", function () {

        visibilityCache = null;

    });

    window.addEventListener("orientationchange", function () {

        visibilityCache = null;

    });


    /* =================================================
       FENSTER AKTUALISIEREN
       ================================================= */

    function renderLights() {

        context.clearRect(

            0,

            0,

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
       VERTEILTE BÜRORÄUME AUSWÄHLEN
       ================================================= */

    function chooseDistributedWindow(items, selected) {

        if (!items.length) {

            return null;

        }

        const distributed = items.filter(

            item => selected.every(function (other) {

                const distance = Math.hypot(

                    item.x - other.x,

                    item.y - other.y

                );

                return distance > 32;

            })

        );

        return randomItem(

            distributed.length

                ? distributed

                : items

        );

    }


    /* =================================================
       EINZELNE BÜRORÄUME WECHSELN
       ================================================= */

    function changeSingleWindows() {

        if (!windows.length) {
            return;
        }

        updateVisibilityCache();

        const now = Date.now();

        const visibleWindows = windows.filter(
            isWindowVisible
        );

        const available = visibleWindows.filter(

            item =>

                now - item.changedAt >

                cityLighting.singleWindowHoldTime

        );

        if (!available.length) {

            return;

        }

        const modified = visibleWindows.filter(

            item => item.lit !== item.initiallyLit

        );

        const restoreMode =

            modified.length >

            visibleWindows.length *

            cityLighting.maximumChangedRatio;

        const requestedChanges = Math.floor(

            randomBetween(

                cityLighting.singleWindowCountMin,

                cityLighting.singleWindowCountMax + 1

            )

        );

        const numberOfChanges = Math.min(

            requestedChanges,

            available.length

        );

        const selected = [];

        for (

            let n = 0;

            n < numberOfChanges;

            n++

        ) {

            let candidates = available.filter(

                item => !selected.includes(item)

            );

            if (!candidates.length) {

                break;

            }

            const desiredState = n % 2 === 0;

            const oppositeState = candidates.filter(

                item => item.lit !== desiredState

            );

            if (oppositeState.length) {

                candidates = oppositeState;

            }

            if (restoreMode) {

                const restoreCandidates =
                    candidates.filter(

                        item =>
                            item.lit !== item.initiallyLit

                    );

                if (restoreCandidates.length) {

                    candidates = restoreCandidates;

                }

            }

            const item =
                chooseDistributedWindow(

                    candidates,

                    selected

                );

            if (!item) {

                break;

            }

            item.lit = !item.lit;

            item.changedAt = now;

            selected.push(item);

        }

        if (selected.length) {

            renderLights();

        }

    }


    /* =================================================
       KOMPLETTE BÜROETAGEN WECHSELN
       ================================================= */

    function changeFloor() {

        if (!floors.length) {
            return;
        }

        updateVisibilityCache();

        const now = Date.now();

        const candidates = floors.filter(

            floor => {

                const visible =
                    floor.filter(isWindowVisible);

                const sufficientlyVisible =

                    visible.length >=

                    Math.max(

                        3,

                        Math.ceil(floor.length * 0.5)

                    );

                const ready = floor.every(

                    item =>

                        now - item.changedAt >

                        cityLighting.floorHoldTime

                );

                return sufficientlyVisible && ready;

            }

        );

        if (!candidates.length) {

            return;

        }

        const floor =
            randomItem(candidates);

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

    function scheduleSingleWindow(firstRun = false) {

        clearTimeout(singleWindowTimer);

        if (

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        const delay = firstRun

            ? randomBetween(800, 1400)

            : randomBetween(

                cityLighting.singleWindowDelayMin,

                cityLighting.singleWindowDelayMax

            );

        singleWindowTimer = setTimeout(

            function () {

                changeSingleWindows();

                scheduleSingleWindow();

            },

            delay

        );

    }


    /* =================================================
       ZEITSTEUERUNG GANZER BÜROETAGEN
       ================================================= */

    function scheduleFloor(firstRun = false) {

        clearTimeout(floorTimer);

        if (

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        const delay = firstRun

            ? randomBetween(5000, 8000)

            : randomBetween(

                cityLighting.floorDelayMin,

                cityLighting.floorDelayMax

            );

        floorTimer = setTimeout(

            function () {

                changeFloor();

                scheduleFloor();

            },

            delay

        );

    }


    /* =================================================
       ANIMATIONEN STARTEN
       ================================================= */

    function startAnimations(firstRun = false) {

        if (

            !initialized ||

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        scheduleSingleWindow(firstRun);

        scheduleFloor(firstRun);

    }


    /* =================================================
       ANIMATIONEN PAUSIEREN
       ================================================= */

    function stopAnimations() {

        clearTimeout(singleWindowTimer);

        clearTimeout(floorTimer);

        singleWindowTimer = null;

        floorTimer = null;

    }


    /* =================================================
       SKYLINE INITIALISIEREN
       ================================================= */

    function initializeCity() {

        initializationScheduled = false;

        if (

            initialized ||

            !skylineImage.naturalWidth ||

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        try {

            prepareWindows();

            initialized = true;

            visibilityCache = null;

            renderLights();

            startAnimations(true);

        } catch (error) {

            console.warn(

                "SoundGate: Fensterbeleuchtung konnte " +

                "nicht initialisiert werden.",

                error

            );

        }

    }


    /* =================================================
       SKYLINE – VERZÖGERTER START NACH SEITENAUFBAU
       ================================================= */

    function scheduleCityInitialization() {

        if (

            initialized ||

            initializationScheduled ||

            document.hidden ||

            reducedMotion.matches ||

            !skylineImage.naturalWidth

        ) {

            return;

        }

        initializationScheduled = true;

        requestAnimationFrame(function () {

            requestAnimationFrame(function () {

                window.setTimeout(function () {

                    if (

                        typeof window.requestIdleCallback ===
                        "function"

                    ) {

                        window.requestIdleCallback(

                            initializeCity,

                            {

                                timeout: 1500

                            }

                        );

                    } else {

                        initializeCity();

                    }

                }, 650);

            });

        });

    }


    /* =================================================
       SKYLINE-BILD ÜBERPRÜFEN
       ================================================= */

    if (

        skylineImage.complete &&

        skylineImage.naturalWidth

    ) {

        scheduleCityInitialization();

    } else {

        skylineImage.addEventListener(

            "load",

            scheduleCityInitialization,

            { once: true }

        );

    }


    /* =================================================
       ENERGIESPAREN BEI INAKTIVEM BROWSER-TAB
       ================================================= */

    document.addEventListener(

        "visibilitychange",

        function () {

            if (document.hidden) {

                stopAnimations();

            } else {

                if (!initialized) {

                    scheduleCityInitialization();

                } else {

                    startAnimations(true);

                }

            }

        }

    );


    /* =================================================
       RÜCKKEHR AUS DEM BROWSER-VERLAUF
       ================================================= */

    window.addEventListener(

        "pagehide",

        stopAnimations

    );

    window.addEventListener(

        "pageshow",

        function () {

            visibilityCache = null;

            if (!initialized) {

                scheduleCityInitialization();

            } else {

                startAnimations(true);

            }

        }

    );


    /* =================================================
       REDUZIERTE BEWEGUNG
       ================================================= */

    function handleReducedMotion() {

        if (reducedMotion.matches) {

            stopAnimations();

            windows.forEach(function (item) {

                item.lit = item.initiallyLit;

            });

            renderLights();

        } else {

            if (!initialized) {

                scheduleCityInitialization();

            } else {

                startAnimations(true);

            }

        }

    }

    if (reducedMotion.addEventListener) {

        reducedMotion.addEventListener(

            "change",

            handleReducedMotion

        );

    } else if (reducedMotion.addListener) {

        reducedMotion.addListener(
            handleReducedMotion
        );

    }

});
