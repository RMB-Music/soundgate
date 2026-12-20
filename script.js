/* =====================================================
   R.M.B. – SOUNDGATE
   SCRIPT.JS
   ===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const landscapeFormat = window.matchMedia(
        "(orientation: landscape) and (min-width: 768px)"
    );

    const copyrightYear =
        document.getElementById("copyright-year");

    if (copyrightYear) {
        copyrightYear.textContent = new Date().getFullYear();
    }

    function randomBetween(min, max) {
        return Math.random() * (max - min) + min;
    }

    function randomItem(items) {
        return items[Math.floor(Math.random() * items.length)];
    }

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    /* =================================================
       R.M.B. – PLATTFORMEN
       ================================================= */

    const platformLinks = {

        "facebook": "https://www.facebook.com/profile.php?id=61573345348508",

        "tiktok": "https://www.tiktok.com/@r.m.b2240",

        "instagram": "https://instagram.com/ronny.m.b",

        "youtube-social": "https://youtube.com/@r1xlmb",

        "youtube": "https://youtube.com/channel/UCnSoQAhL4tsvkq_j8N7UATw",

        "spotify": "https://open.spotify.com/artist/6dj271I9iX2SNRuQ5QL2iV",

        "amazon-music": "https://music.amazon.de/artists/B0GTWVM9XX/r-m-b?marketplaceId=A1PA6795UKMFR9&musicTerritory=DE",

        "soundcloud": "https://soundcloud.com/ronny-bausys",

        "kibeats": "https://kibeats.com/artist/371/rmb",

        "apple-music": "https://music.apple.com/de/artist/r-m-b/1886133179",

        "itunes": "https://itunes.apple.com/de/artist/r-m-b/id1886133179"

    };

    document.querySelectorAll("[data-platform]").forEach(function (button) {

        const url = platformLinks[button.dataset.platform];

        if (!url) return;

        button.href = url;
        button.target = "_blank";
        button.rel = "noopener noreferrer";

        button.removeAttribute("aria-disabled");
        button.removeAttribute("role");

    });

    /* =================================================
       PLAYLISTS
       ================================================= */

    const playlists = {

        youtube: {
            id: "PLQjsa7gzDLGg",
            url: "https://youtube.com/playlist?list=PLQjsa7gzDLGg"
        },

        amazon: {
            id: "586f76a4b6fa481cb6447fea32ac865fdede",
            url: "https://music.amazon.de/user-playlists/586f76a4b6fa481cb6447fea32ac865fdede"
        },

        spotify: {
            id: "4zhrYDbNuLSR6iaGz1DsRV",
            url: "https://open.spotify.com/playlist/4zhrYDbNuLSR6iaGz1DsRV"
        }

    };

    /* =================================================
       TASTENBELEUCHTUNG
       ================================================= */

    const lightButtons = Array.from(
        document.querySelectorAll(
            ".navigation-button, .social-button"
        )
    );

    const navigationDelay = 1000;

    let navigationTimer = null;
    let navigationPending = false;

    function clearPendingNavigation() {

        clearTimeout(navigationTimer);

        navigationTimer = null;
        navigationPending = false;

    }

    function getButtonKey(button) {

        return button.dataset.platform || "official-website";

    }

    function deactivateAllButtons() {

        lightButtons.forEach(function (button) {
            button.classList.remove("is-active");
        });

    }

    function activateButton(button, remember = true) {

        if (!button) return;

        deactivateAllButtons();

        button.classList.add("is-active");

        if (remember) {

            try {

                history.replaceState(
                    {
                        ...history.state,
                        soundgateActiveButton: getButtonKey(button)
                    },
                    ""
                );

            } catch (error) {

                console.warn(
                    "SoundGate: Tastenzustand",
                    error
                );

            }

        }

    }

    function restoreActiveButton() {

        deactivateAllButtons();

        const savedButton =
            history.state?.soundgateActiveButton;

        if (!savedButton) return;

        const button = lightButtons.find(
            item => getButtonKey(item) === savedButton
        );

        if (button) {
            activateButton(button, false);
        }

    }

    function registerDelayedNavigation(button) {

        button.addEventListener("click", function (event) {

            if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) return;

            if (
                button.getAttribute("aria-disabled") === "true"
            ) {

                event.preventDefault();
                return;

            }

            const destination = button.href;

            if (!destination) return;

            event.preventDefault();

            clearPendingNavigation();

            navigationPending = true;

            activateButton(button);

            navigationTimer = window.setTimeout(function () {

                if (!navigationPending) return;

                navigationPending = false;
                navigationTimer = null;

                window.location.assign(destination);

            }, navigationDelay);

        });

    }

    lightButtons.forEach(registerDelayedNavigation);

    deactivateAllButtons();

    window.addEventListener(
        "pagehide",
        clearPendingNavigation
    );

    window.addEventListener("pageshow", function (event) {

        if (event.persisted) {
            restoreActiveButton();
        }

    });

    /* =================================================
       OFFIZIELLE MUSIKPLAYER
       ================================================= */

    function initializePlaylistPlayer() {

        const releaseSection =
            document.getElementById("featured-release");

        const youtubeFrame =
            document.getElementById("featured-video");

        if (!releaseSection || !youtubeFrame) return;

        const videoContainer = youtubeFrame.parentElement;

        /*
         * Neutraler Ausgangszustand:
         * Keine Musikplattform ist ausgewählt.
         *
         * Das YouTube-Vorschaubild bleibt sichtbar,
         * ohne dass die YouTube-Taste aktiviert wird.
         */

        let currentMode = null;
        let displayedMode = "youtube";

        let youtubePlayer = null;
        let youtubeReady = false;

        let skipLightTimer = null;

        /* =============================================
           YOUTUBE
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
            location.protocol === "https:" ||
            location.protocol === "http:"
        ) {

            youtubeParameters.set(
                "origin",
                location.origin
            );

        }

        const youtubeEmbedURL =
            "https://www.youtube-nocookie.com/embed/videoseries?" +
            youtubeParameters.toString();

        if (youtubeFrame.src !== youtubeEmbedURL) {
            youtubeFrame.src = youtubeEmbedURL;
        }

        youtubeFrame.title = "R.M.B. – YouTube Playlist";

        /* =============================================
           SPOTIFY UND AMAZON MUSIC
           ============================================= */

        function createPlayerFrame(id, title) {

            const frame = document.createElement("iframe");

            frame.id = id;
            frame.title = title;

            frame.allow =
                "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";

            frame.allowFullscreen = true;
            frame.loading = "lazy";
            frame.hidden = true;

            frame.style.display = "none";
            frame.style.width = "100%";
            frame.style.height = "100%";
            frame.style.border = "0";

            videoContainer.appendChild(frame);

            return frame;

        }

        const spotifyFrame = createPlayerFrame(
            "spotify-playlist-frame",
            "R.M.B. – Spotify Playlist"
        );

        const amazonFrame = createPlayerFrame(
            "amazon-playlist-frame",
            "R.M.B. – Amazon Music Playlist"
        );

        const spotifyEmbedURL =
            "https://open.spotify.com/embed/playlist/" +
            playlists.spotify.id +
            "?theme=0";

        const amazonEmbedURL =
            "https://music.amazon.de/embed/" +
            playlists.amazon.id +
            "/?id=" +
            playlists.amazon.id;

        /* =============================================
           FESTSTEHENDE ZWEIZEILIGE PLAYER-STEUERUNG
           ============================================= */

        const toolbar = document.createElement("div");

        toolbar.className = "player-toolbar";

        toolbar.setAttribute(
            "aria-label",
            "Playlist-Steuerung"
        );

        toolbar.style.display = "grid";

        toolbar.style.gridTemplateColumns =
            "repeat(3, minmax(0, 1fr))";

        toolbar.style.gridTemplateRows =
            "28px 28px";

        toolbar.style.alignItems = "center";

        function createControl(text, label) {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "player-control";
            button.textContent = text;

            button.setAttribute("aria-label", label);

            return button;

        }

        const youtubeButton = createControl(
            "YouTube",
            "YouTube Playlist auswählen"
        );

        const amazonButton = createControl(
            "Amazon Music",
            "Amazon Music Playlist auswählen"
        );

        const spotifyButton = createControl(
            "Spotify",
            "Spotify Playlist auswählen"
        );

        const modeButtons = {
            youtube: youtubeButton,
            amazon: amazonButton,
            spotify: spotifyButton
        };

        Object.values(modeButtons).forEach(function (button, index) {

            button.classList.add("player-mode-button");

            button.style.minWidth = "0";
            button.style.width = "100%";

            button.style.gridColumn = String(index + 1);
            button.style.gridRow = "1";

            button.setAttribute("aria-pressed", "false");

        });

        /* =============================================
           YOUTUBE – SKIP-TASTEN
           ============================================= */

        const youtubeControls = document.createElement("div");

        youtubeControls.className =
            "player-secondary-controls player-youtube-controls";

        youtubeControls.setAttribute("role", "group");

        youtubeControls.setAttribute(
            "aria-label",
            "YouTube Titelsteuerung"
        );

        youtubeControls.style.gridColumn = "1";
        youtubeControls.style.gridRow = "2";

        youtubeControls.style.width = "100%";
        youtubeControls.style.minWidth = "0";
        youtubeControls.style.height = "28px";

        youtubeControls.style.display = "grid";

        youtubeControls.style.gridTemplateColumns =
            "repeat(2, minmax(0, 1fr))";

        youtubeControls.style.gap = "5px";

        const previousButton = createControl(
            "‹",
            "Vorheriger YouTube-Titel"
        );

        const nextButton = createControl(
            "›",
            "Nächster YouTube-Titel"
        );

        [previousButton, nextButton].forEach(function (button) {

            button.classList.add("player-skip");

            button.style.width = "100%";
            button.style.minWidth = "0";
            button.style.height = "28px";

            button.disabled = true;

        });

        youtubeControls.append(
            previousButton,
            nextButton
        );

        youtubeControls.hidden = true;

        /* =============================================
           AMAZON MUSIC – AUTO PREVIEW
           ============================================= */

        const amazonControls = document.createElement("div");

        amazonControls.className =
            "player-secondary-controls player-amazon-controls";

        amazonControls.style.gridColumn = "2";
        amazonControls.style.gridRow = "2";
        amazonControls.style.width = "100%";
        amazonControls.style.minWidth = "0";
        amazonControls.style.height = "28px";

        const amazonInfo = document.createElement("span");

        amazonInfo.className =
            "player-control player-info-button";

        amazonInfo.textContent = "Auto Preview";

        amazonInfo.setAttribute(
            "aria-label",
            "Automatische Wiedergabe der Amazon Music Hörproben"
        );

        amazonInfo.title =
            "Automatischer Wechsel zur nächsten Hörprobe";

        amazonInfo.style.width = "100%";
        amazonInfo.style.minWidth = "0";
        amazonInfo.style.height = "28px";
        amazonInfo.style.cursor = "default";
        amazonInfo.style.padding = "3px 4px";

        amazonControls.appendChild(amazonInfo);

        amazonControls.hidden = true;

        /* =============================================
           SPOTIFY – IN-PLAYER CONTROLS
           ============================================= */

        const spotifyControls = document.createElement("div");

        spotifyControls.className =
            "player-secondary-controls player-spotify-controls";

        spotifyControls.style.gridColumn = "3";
        spotifyControls.style.gridRow = "2";
        spotifyControls.style.width = "100%";
        spotifyControls.style.minWidth = "0";
        spotifyControls.style.height = "28px";

        const spotifyInfo = document.createElement("span");

        spotifyInfo.className =
            "player-control player-info-button";

        spotifyInfo.textContent = "In-Player Controls";

        spotifyInfo.setAttribute(
            "aria-label",
            "Titelsteuerung direkt im Spotify Player"
        );

        spotifyInfo.title =
            "Die Wiedergabesteuerung befindet sich im Spotify Player";

        spotifyInfo.style.width = "100%";
        spotifyInfo.style.minWidth = "0";
        spotifyInfo.style.height = "28px";
        spotifyInfo.style.cursor = "default";
        spotifyInfo.style.padding = "3px 4px";

        spotifyControls.appendChild(spotifyInfo);

        spotifyControls.hidden = true;

        /* =============================================
           PLAYER – BEDIENELEMENTE ZUSAMMENFÜGEN
           ============================================= */

        toolbar.append(
            youtubeButton,
            amazonButton,
            spotifyButton,
            youtubeControls,
            amazonControls,
            spotifyControls
        );

        releaseSection.appendChild(toolbar);

        /* =============================================
           SKIP-TASTEN – LICHTIMPULS
           ============================================= */

        function clearSkipLighting() {

            clearTimeout(skipLightTimer);

            skipLightTimer = null;

            previousButton.classList.remove("is-active");
            nextButton.classList.remove("is-active");

        }

        function illuminateSkipButton(button) {

            if (!button || button.disabled) return;

            clearSkipLighting();

            button.classList.add("is-active");

            skipLightTimer = window.setTimeout(function () {

                button.classList.remove("is-active");

                skipLightTimer = null;

            }, 500);

        }

        /* =============================================
           PLAYER – AKTIVE TASTENZUSTÄNDE
           ============================================= */

        function updatePlayerControls() {

            Object.entries(modeButtons).forEach(
                function ([mode, button]) {

                    const active = currentMode === mode;

                    button.classList.toggle(
                        "is-active",
                        active
                    );

                    button.setAttribute(
                        "aria-pressed",
                        String(active)
                    );

                }
            );

            const youtubeActive =
                currentMode === "youtube";

            previousButton.disabled =
                !youtubeActive || !youtubeReady;

            nextButton.disabled =
                !youtubeActive || !youtubeReady;

            /*
             * Ohne Auswahl bleibt die zweite Zeile leer.
             * Ihre Höhe bleibt vollständig erhalten.
             */

            youtubeControls.hidden =
                currentMode !== "youtube";

            amazonControls.hidden =
                currentMode !== "amazon";

            spotifyControls.hidden =
                currentMode !== "spotify";

            if (!youtubeActive) {
                clearSkipLighting();
            }

        }

        /* =============================================
           PLAYER – IFRAMES
           ============================================= */

        function hideFrame(frame, unload = false) {

            frame.hidden = true;
            frame.style.display = "none";

            if (unload) {
                frame.removeAttribute("src");
            }

        }

        function showFrame(frame, url = null) {

            if (url && frame.src !== url) {
                frame.src = url;
            }

            frame.hidden = false;
            frame.style.display = "block";

        }

        function pauseYouTube() {

            if (
                youtubeReady &&
                youtubePlayer &&
                typeof youtubePlayer.pauseVideo === "function"
            ) {

                youtubePlayer.pauseVideo();

            } else {

                youtubeFrame.src = youtubeEmbedURL;

            }

        }

        /* =============================================
           PLAYER WECHSELN
           ============================================= */

        function switchPlayer(mode) {

            if (
                !playlists[mode] ||
                currentMode === mode
            ) return;

            clearPendingNavigation();
            clearSkipLighting();

            /*
             * Beim erstmaligen Auswählen von YouTube
             * bleibt das bereits sichtbare Video erhalten.
             */

            if (displayedMode === mode) {

                currentMode = mode;

                updatePlayerControls();

                return;

            }

            if (displayedMode === "youtube") {
                pauseYouTube();
            }

            hideFrame(youtubeFrame);
            hideFrame(spotifyFrame, true);
            hideFrame(amazonFrame, true);

            currentMode = mode;
            displayedMode = mode;

            switch (mode) {

                case "youtube":

                    showFrame(youtubeFrame);

                    break;

                case "amazon":

                    showFrame(
                        amazonFrame,
                        amazonEmbedURL
                    );

                    break;

                case "spotify":

                    showFrame(
                        spotifyFrame,
                        spotifyEmbedURL
                    );

                    break;

            }

            updatePlayerControls();

        }

        youtubeButton.addEventListener("click", function () {
            switchPlayer("youtube");
        });

        amazonButton.addEventListener("click", function () {
            switchPlayer("amazon");
        });

        spotifyButton.addEventListener("click", function () {
            switchPlayer("spotify");
        });

        previousButton.addEventListener("click", function () {

            if (
                youtubeReady &&
                youtubePlayer &&
                currentMode === "youtube"
            ) {

                illuminateSkipButton(previousButton);

                youtubePlayer.previousVideo();

            }

        });

        nextButton.addEventListener("click", function () {

            if (
                youtubeReady &&
                youtubePlayer &&
                currentMode === "youtube"
            ) {

                illuminateSkipButton(nextButton);

                youtubePlayer.nextVideo();

            }

        });

        window.addEventListener(
            "pagehide",
            clearSkipLighting
        );

        /* =============================================
           YOUTUBE API
           ============================================= */

        function connectYouTubeAPI() {

            if (
                !window.YT ||
                !window.YT.Player ||
                youtubePlayer
            ) return;

            youtubePlayer = new window.YT.Player(
                "featured-video",
                {
                    events: {

                        onReady: function (event) {

                            youtubeReady = true;

                            if (displayedMode !== "youtube") {

                                event.target.pauseVideo();

                            }

                            updatePlayerControls();

                        },

                        onError: function () {

                            youtubeReady = false;

                            clearSkipLighting();

                            updatePlayerControls();

                        }

                    }
                }
            );

        }

        if (window.YT && window.YT.Player) {

            connectYouTubeAPI();

        } else {

            const previousReadyCallback =
                window.onYouTubeIframeAPIReady;

            window.onYouTubeIframeAPIReady = function () {

                if (typeof previousReadyCallback === "function") {

                    previousReadyCallback();

                }

                connectYouTubeAPI();

            };

            if (!document.querySelector(
                'script[src="https://www.youtube.com/iframe_api"]'
            )) {

                const apiScript =
                    document.createElement("script");

                apiScript.src =
                    "https://www.youtube.com/iframe_api";

                apiScript.async = true;

                document.head.appendChild(apiScript);

            }

        }

        updatePlayerControls();

    }

    try {

        initializePlaylistPlayer();

    } catch (error) {

        console.warn("SoundGate: Player", error);

    }

    restoreActiveButton();

    /* =================================================
       R.M.B. – DIAMANT
       ================================================= */

    const diamondStage =
        document.getElementById("diamond-stage");

    const diamondRotor =
        document.getElementById("diamond-rotor");

    const diamondImage =
        document.getElementById("rmb-diamond");

    const diamondCanvas =
        document.getElementById("diamond-3d");

    const staticDiamond =
        "images/logo/rmb-diamond.webp";

    const animatedDiamond =
        "images/logo/rmb-diamond-animated.webp";

    const glintPoints = [
        [25.1, 35.2],
        [39.7, 20.1],
        [63.5, 50.3],
        [76.0, 35.2],
        [54.0, 20.9],
        [51.4, 67.6]
    ];

    let diamondReady = false;
    let diamondFailed = false;
    let glintLayer = null;

    const glints = [];

    function showStaticDiamond() {

        diamondReady = false;

        if (glintLayer) {
            glintLayer.hidden = true;
        }

        if (diamondImage) {
            diamondImage.src = staticDiamond;
        }

    }

    function initializeDiamond() {

        if (
            !diamondStage ||
            !diamondRotor ||
            !diamondImage ||
            reducedMotion.matches ||
            diamondFailed
        ) return;

        diamondStage.classList.remove("has-3d");

        if (diamondCanvas) {
            diamondCanvas.hidden = true;
        }

        if (!glintLayer) {

            glintLayer = document.createElement("div");

            glintLayer.className = "sg-gem-glints";

            glintLayer.setAttribute("aria-hidden", "true");

            glintLayer.hidden = true;

            for (let i = 0; i < 2; i++) {

                const glint = document.createElement("span");

                glint.className = "sg-gem-glint";

                glintLayer.appendChild(glint);

                glints.push(glint);

            }

            diamondRotor.appendChild(glintLayer);

            diamondImage.addEventListener("load", function () {

                if (
                    !reducedMotion.matches &&
                    !diamondFailed &&
                    diamondImage.src.endsWith(
                        "/rmb-diamond-animated.webp"
                    )
                ) {

                    diamondReady = true;

                    glintLayer.hidden = false;

                }

            });

            diamondImage.addEventListener("error", function () {

                if (
                    diamondImage.src.endsWith(
                        "/rmb-diamond-animated.webp"
                    )
                ) {

                    diamondFailed = true;

                    showStaticDiamond();

                }

            });

        }

        diamondImage.setAttribute("fetchpriority", "high");

        if (
            !diamondImage.src.endsWith(
                "/rmb-diamond-animated.webp"
            )
        ) {

            diamondImage.src = animatedDiamond;

        }

        if (
            diamondImage.complete &&
            diamondImage.naturalWidth &&
            diamondImage.src.endsWith(
                "/rmb-diamond-animated.webp"
            )
        ) {

            diamondReady = true;

            glintLayer.hidden = false;

        }

    }

    /* =================================================
       DIAMANT – LICHTREFLEXE
       ================================================= */

    function renderDiamond(time) {

        if (
            !diamondReady ||
            !glintLayer ||
            glintLayer.hidden
        ) return;

        glints.forEach(function (glint, i) {

            const period = i ? 4.7 : 3.4;

            const elapsed =
                time + (i ? 2.05 : 0);

            const cycle =
                Math.floor(elapsed / period);

            const phase =
                (elapsed % period) / period;

            const point = glintPoints[
                (cycle * (i ? 5 : 1) + i * 3) %
                glintPoints.length
            ];

            const pulse = phase < 0.78

                ? Math.pow(
                    Math.sin(Math.PI * phase / 0.78),
                    1.7
                )

                : 0;

            const shift =
                Math.sin(phase * Math.PI * 2) * 1.65;

            glint.style.left =
                (point[0] + shift) + "%";

            glint.style.top =
                (point[1] + shift * 0.25) + "%";

            glint.style.opacity =
                String(pulse * (i ? 0.68 : 1));

            glint.style.transform =
                "translate(-50%, -50%) scale(" +
                (0.72 + pulse * 0.42) +
                ")";

        });

    }

    /* =================================================
       MAIN – WASSEROBERFLÄCHE
       ================================================= */

    const riverLayer =
        document.getElementById("river-layer");

    const riverImage =
        document.getElementById("river-image");

    const riverCanvas =
        document.getElementById("river-surface");

    const waterSettings = {

        waveAmplitude: 12.0,
        waveSpeed: 3.1,
        waveFrequency: 0.12,

        secondaryAmplitude: 4.0,
        flowSpeed: 2.2,

        maximumWidth: 1200,
        maximumHeight: 420,

        reflectionStrength: 0.65

    };

    let riverContext = null;
    let waterReady = false;

    let waterBuffer = null;
    let waterBufferContext = null;

    const waterPadding = 24;

    function initializeWater() {

        if (
            !riverLayer ||
            !riverImage ||
            !riverCanvas ||
            !riverImage.naturalWidth ||
            reducedMotion.matches
        ) return;

        try {

            riverContext = riverCanvas.getContext("2d", {
                alpha: true
            });

            if (!riverContext) return;

            waterBuffer =
                document.createElement("canvas");

            waterBufferContext =
                waterBuffer.getContext("2d", {
                    alpha: true
                });

            if (!waterBufferContext) return;

            riverCanvas.hidden = false;

            resizeWater();

            riverLayer.classList.add("has-water-animation");

            waterReady = true;

        } catch (error) {

            waterReady = false;

            riverCanvas.hidden = true;

            riverLayer.classList.remove("has-water-animation");

            console.warn("SoundGate: Wasseranimation", error);

        }

    }

    function resizeWater() {

        if (
            !waterBuffer ||
            !waterBufferContext ||
            !riverImage.naturalWidth
        ) return;

        const layerBounds =
            riverLayer.getBoundingClientRect();

        const imageBounds =
            riverImage.getBoundingClientRect();

        if (
            layerBounds.width <= 0 ||
            layerBounds.height <= 0
        ) return;

        const ratio = Math.min(
            window.devicePixelRatio || 1,
            1.5,
            waterSettings.maximumWidth / layerBounds.width,
            waterSettings.maximumHeight / layerBounds.height
        );

        const width = Math.max(
            1,
            Math.round(layerBounds.width * ratio)
        );

        const height = Math.max(
            1,
            Math.round(layerBounds.height * ratio)
        );

        riverCanvas.width = width;
        riverCanvas.height = height;

        waterBuffer.width =
            width + waterPadding * 2;

        waterBuffer.height = height;

        waterBufferContext.clearRect(
            0,
            0,
            waterBuffer.width,
            waterBuffer.height
        );

        const imageX =
            (imageBounds.left - layerBounds.left) *
            ratio + waterPadding;

        const imageY =
            (imageBounds.top - layerBounds.top) * ratio;

        waterBufferContext.drawImage(
            riverImage,
            imageX,
            imageY,
            imageBounds.width * ratio,
            imageBounds.height * ratio
        );

        waterBufferContext.drawImage(
            waterBuffer,
            waterPadding, 0,
            1, height,
            0, 0,
            waterPadding, height
        );

        waterBufferContext.drawImage(
            waterBuffer,
            waterPadding + width - 1, 0,
            1, height,
            waterPadding + width, 0,
            waterPadding, height
        );

    }

    function renderWater(time) {

        if (
            !waterReady ||
            !riverContext ||
            !waterBuffer
        ) return;

        const ctx = riverContext;

        const width = riverCanvas.width;
        const height = riverCanvas.height;

        ctx.clearRect(0, 0, width, height);

        const bandHeight = Math.max(
            1,
            Math.round(height / 160)
        );

        for (let y = 0; y < height; y += bandHeight) {

            const depth =
                y / Math.max(1, height);

            const amplitude =
                waterSettings.waveAmplitude *
                (0.52 + depth * 0.48);

            const primaryWave = Math.sin(
                y * waterSettings.waveFrequency -
                time * waterSettings.waveSpeed
            ) * amplitude;

            const secondaryWave = Math.sin(
                y * 0.39 -
                time * waterSettings.flowSpeed +
                depth * 3
            ) * waterSettings.secondaryAmplitude;

            const displacement =
                primaryWave + secondaryWave;

            const sourceY = clamp(
                y +
                Math.sin(y * 0.21 - time * 1.45) *
                (0.25 + depth * 0.75) * 2.7,
                0,
                Math.max(0, height - bandHeight)
            );

            const actualHeight =
                Math.min(bandHeight, height - y);

            ctx.drawImage(
                waterBuffer,
                waterPadding + displacement,
                sourceY,
                width,
                actualHeight,
                0,
                y,
                width,
                actualHeight
            );

        }

        ctx.save();

        ctx.globalCompositeOperation = "screen";

        const lineCount =
            Math.max(9, Math.round(height / 8));

        for (let i = 0; i < lineCount; i++) {

            const baseDepth =
                (i + 1) / (lineCount + 1);

            const depth =
                Math.pow(baseDepth, 1.35);

            const y =
                depth * height +
                Math.sin(time * 0.7 + i * 0.8) *
                (0.5 + depth * 1.7);

            const brightness =
                (0.5 + Math.sin(time * 2.0 + i * 1.73) * 0.5) *
                waterSettings.reflectionStrength *
                (0.3 + depth * 0.7);

            const sectionWidth =
                width * (0.10 + depth * 0.18);

            const x =
                ((i * 0.271 + time * 0.075) % 1) * width;

            const gradient = ctx.createLinearGradient(
                x - sectionWidth / 2,
                y,
                x + sectionWidth / 2,
                y
            );

            gradient.addColorStop(
                0,
                "rgba(75,149,255,0)"
            );

            gradient.addColorStop(
                0.5,
                `rgba(148,205,255,${brightness})`
            );

            gradient.addColorStop(
                1,
                "rgba(75,149,255,0)"
            );

            ctx.strokeStyle = gradient;

            ctx.lineWidth = 0.9 + depth * 0.85;

            ctx.beginPath();

            ctx.moveTo(x - sectionWidth / 2, y);

            ctx.quadraticCurveTo(
                x,
                y + Math.sin(time + i) * depth * 1.4,
                x + sectionWidth / 2,
                y
            );

            ctx.stroke();

        }

        ctx.restore();

    }

    /* =================================================
       VISUELLE ANIMATIONSSCHLEIFE
       ================================================= */

    let visualFrame = null;
    let lastVisualFrame = 0;
    let visualStartTime = 0;
    let elapsedVisualTime = 0;

    const targetFPS = 24;
    const frameInterval = 1000 / targetFPS;

    function animateVisuals(timestamp) {

        visualFrame = null;

        if (
            document.hidden ||
            reducedMotion.matches
        ) return;

        if (!visualStartTime) {
            visualStartTime = timestamp;
        }

        const elapsed =
            elapsedVisualTime +
            (timestamp - visualStartTime) / 1000;

        if (timestamp - lastVisualFrame >= frameInterval) {

            lastVisualFrame =
                timestamp -
                ((timestamp - lastVisualFrame) % frameInterval);

            if (diamondReady) {

                try {

                    renderDiamond(elapsed);

                } catch (error) {

                    if (glintLayer) {
                        glintLayer.hidden = true;
                    }

                    diamondReady = false;

                    console.warn("SoundGate: Funkeln", error);

                }

            }

            if (waterReady) {

                try {

                    renderWater(elapsed);

                } catch (error) {

                    waterReady = false;

                    riverCanvas.hidden = true;

                    riverLayer.classList.remove(
                        "has-water-animation"
                    );

                    console.warn("SoundGate: Wasser", error);

                }

            }

        }

        visualFrame =
            requestAnimationFrame(animateVisuals);

    }

    function startVisualAnimations() {

        if (
            visualFrame !== null ||
            document.hidden ||
            reducedMotion.matches
        ) return;

        visualStartTime = 0;
        lastVisualFrame = 0;

        visualFrame =
            requestAnimationFrame(animateVisuals);

    }

    function stopVisualAnimations() {

        if (visualFrame !== null) {

            cancelAnimationFrame(visualFrame);

            visualFrame = null;

        }

        if (visualStartTime) {

            elapsedVisualTime +=
                (performance.now() - visualStartTime) / 1000;

        }

        visualStartTime = 0;

    }

    /* =================================================
       FRANKFURTER SKYLINE – BÜROBELEUCHTUNG
       ================================================= */

    const skylineImage =
        document.getElementById("skyline-image");

    const cityCanvas =
        document.getElementById("city-window-lights");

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

    const referenceWidth = 941;
    const referenceHeight = 1672;

    const canvasWidth = 1412;
    const canvasHeight = 2508;

    const scaleX = canvasWidth / referenceWidth;
    const scaleY = canvasHeight / referenceHeight;

    const skylineOffsetY = 580;

    let cityContext = null;
    let cityReady = false;
    let cityScheduled = false;

    let singleWindowTimer = null;
    let floorTimer = null;

    let visibilityCache = null;

    const windows = [];
    const floors = [];

    const lightColors = {

        warm: [255, 229, 179],
        neutral: [235, 244, 255],
        cool: [185, 225, 255]

    };

    const floorDefinitions = [

        [87,342,137,350,10,6,"warm"],
        [87,366,137,373,10,6,"warm"],
        [87,384,137,393,10,6,"neutral"],
        [87,399,137,406,10,6,"cool"],
        [87,419,137,425,10,6,"warm"],
        [87,433,137,439,10,6,"warm"],
        [87,449,137,455,10,6,"warm"],

        [198,375,224,380,6,6,"cool"],
        [198,387,224,391,6,6,"cool"],
        [198,399,224,403,6,6,"neutral"],
        [198,421,224,425,6,6,"cool"],
        [198,436,224,440,6,6,"neutral"],

        [160,340,183,335,5,5,"warm"],
        [160,361,183,356,5,5,"warm"],
        [160,384,183,379,5,5,"neutral"],

        [250,415,291,420,8,5,"warm"],
        [250,438,291,443,8,5,"neutral"],

        [342,358,407,352,16,5,"warm"],
        [342,369,407,363,16,5,"neutral"],
        [342,380,407,374,16,5,"warm"],
        [342,391,407,385,16,5,"neutral"],
        [342,401,407,395,16,5,"cool"],
        [342,410,407,403,16,5,"warm"],
        [342,420,407,413,16,5,"warm"],
        [342,435,407,429,16,5,"neutral"],
        [342,447,397,442,13,5,"cool"],

        [414,350,450,359,8,5,"warm"],
        [414,370,450,380,8,5,"neutral"],
        [414,391,450,401,8,5,"cool"],
        [414,415,450,424,8,5,"warm"],

        [491,403,529,411,7,4,"warm"],
        [491,416,529,424,7,4,"warm"],
        [491,430,529,439,7,4,"neutral"],
        [491,445,529,454,7,4,"warm"],

        [547,211,575,204,6,5,"neutral"],
        [547,230,575,221,6,5,"warm"],
        [547,248,575,239,6,5,"neutral"],
        [547,274,575,265,6,5,"warm"],
        [547,286,575,277,6,5,"warm"],
        [547,326,575,319,6,5,"cool"],
        [547,340,575,333,6,5,"neutral"],
        [547,359,575,351,6,5,"warm"],

        [622,280,653,290,7,5,"warm"],
        [622,294,653,304,7,5,"neutral"],
        [622,310,653,320,7,5,"cool"],
        [622,344,653,355,7,5,"warm"],
        [622,368,653,378,7,5,"neutral"],
        [622,392,651,401,6,5,"warm"],

        [694,307,738,305,8,4,"warm"],
        [694,334,738,332,8,4,"neutral"],
        [694,355,738,353,8,4,"cool"],
        [694,378,738,377,8,4,"warm"],
        [694,400,738,399,8,4,"warm"],
        [694,417,738,416,8,4,"neutral"],
        [694,438,738,436,8,4,"cool"],

        [755,350,783,355,5,4,"neutral"],
        [755,379,783,384,5,4,"warm"],
        [755,411,783,416,5,4,"cool"],

        [820,386,877,374,10,4,"warm"],
        [820,411,877,399,10,4,"neutral"],
        [821,432,875,420,10,4,"warm"],
        [818,450,866,450,9,4,"warm"]

    ];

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

        for (let i = 0; i < pixelData.data.length; i += 4) {

            if (pixelData.data[i + 3] < 200) continue;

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

        if (!visiblePixels) return null;

        return {

            valid:
                visiblePixels >
                pixelData.width * pixelData.height * 0.85,

            initiallyLit:
                brightPixels / visiblePixels > 0.15

        };

    }

    function createDarkPatch(original) {

        const patch = new ImageData(
            original.width,
            original.height
        );

        for (let i = 0; i < original.data.length; i += 4) {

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

            patch.data[i] =
                Math.round(original.data[i] * 0.06);

            patch.data[i + 1] =
                Math.round(original.data[i + 1] * 0.11);

            patch.data[i + 2] =
                Math.round(original.data[i + 2] * 0.19);

            patch.data[i + 3] = Math.round(
                original.data[i + 3] *
                strength *
                cityLighting.darkWindowIntensity
            );

        }

        return patch;

    }

    function createBrightPatch(original, color) {

        const patch = new ImageData(
            original.width,
            original.height
        );

        const intensity =
            randomBetween(0.94, 1);

        for (let y = 0; y < original.height; y++) {

            for (let x = 0; x < original.width; x++) {

                const i =
                    (y * original.width + x) * 4;

                const edgeX = Math.min(
                    (x + 0.5) / original.width,
                    (original.width - x - 0.5) / original.width
                );

                const edgeY = Math.min(
                    (y + 0.5) / original.height,
                    (original.height - y - 0.5) / original.height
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

                patch.data[i] =
                    Math.round(color[0] * texture);

                patch.data[i + 1] =
                    Math.round(color[1] * texture);

                patch.data[i + 2] =
                    Math.round(color[2] * texture);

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
       BÜROFENSTER VORBEREITEN
       ================================================= */

    function prepareWindows() {

        windows.length = 0;
        floors.length = 0;

        const sourceCanvas =
            document.createElement("canvas");

        sourceCanvas.width = canvasWidth;
        sourceCanvas.height = canvasHeight;

        const sourceContext =
            sourceCanvas.getContext("2d", {
                willReadFrequently: true
            });

        if (!sourceContext) return;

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
                    startX + (endX - startX) * position;

                const centerY =
                    skylineOffsetY +
                    startY +
                    (endY - startY) * position;

                const width =
                    Math.max(2, spacing * 0.78);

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

                if (!analysis || !analysis.valid) continue;

                const item = {

                    x: pixelX,
                    y: pixelY,

                    width: pixelWidth,
                    height: pixelHeight,

                    initiallyLit: analysis.initiallyLit,
                    lit: analysis.initiallyLit,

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

        sourceCanvas.width = 1;
        sourceCanvas.height = 1;

    }

    /* =================================================
       SICHTBARKEIT DER BÜROFENSTER
       ================================================= */

    function updateVisibilityCache() {

        if (!cityCanvas) return;

        const bounds =
            cityCanvas.getBoundingClientRect();

        const main =
            document.getElementById("soundgate");

        const coveringElements = document.querySelectorAll(

            ".navigation-button, " +
            ".video-container, " +
            ".social-button, " +
            "#logo-container, " +
            "#soundgate-brand, " +
            ".player-toolbar, " +
            "#player-toggle, " +
            "#platform-toggle, " +
            "#presentation-toggle, " +
            ".soundgate-footer"

        );

        const coveringRects = Array.from(
            coveringElements
        ).filter(function (element) {

            if (
                element.hidden ||
                element.closest("[hidden]")
            ) return false;

            const style =
                window.getComputedStyle(element);

            if (
                style.visibility === "hidden" ||
                style.display === "none" ||
                Number(style.opacity) === 0
            ) return false;

            if (main) {

                const playerPart =
                    element.closest("[data-player-part]");

                if (
                    playerPart &&
                    main.dataset.playerState === "collapsed" &&
                    !main.classList.contains("is-player-moving")
                ) return false;

                const navigation =
                    element.closest("#platform-navigation");

                if (
                    navigation &&
                    main.dataset.platformState === "collapsed" &&
                    !main.classList.contains("is-platform-moving")
                ) return false;

                if (
                    element.classList.contains("soundgate-footer") &&
                    main.dataset.presentationState === "active"
                ) return false;

                if (
                    element.closest("#primary-grips") &&
                    main.dataset.presentationState === "active" &&
                    !main.classList.contains("is-presentation-moving")
                ) return false;

            }

            return true;

        }).map(
            element => element.getBoundingClientRect()
        ).filter(
            rect => rect.width > 0 && rect.height > 0
        );

        visibilityCache = {

            bounds,

            landscape: landscapeFormat.matches,

            coveringRects,

            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight

        };

    }

    function invalidateVisibilityCache() {

        visibilityCache = null;

        if (cityReady && cityCanvas) {
            updateVisibilityCache();
        }

    }

    function isWindowVisible(item) {

        if (!visibilityCache) {
            updateVisibilityCache();
        }

        if (!visibilityCache) return false;

        const {
            bounds,
            landscape,
            coveringRects,
            viewportWidth,
            viewportHeight
        } = visibilityCache;

        const relativeX =
            (item.x + item.width / 2) / canvasWidth;

        const relativeY =
            (item.y + item.height / 2) / canvasHeight;

        const centerX =
            bounds.left + relativeX * bounds.width;

        const centerY =
            bounds.top + relativeY * bounds.height;

        if (
            centerX < 3 ||
            centerX > viewportWidth - 3 ||
            centerY < 3 ||
            centerY > viewportHeight - 3
        ) return false;

        if (
            landscape &&
            (relativeX < 0.075 || relativeX > 0.925)
        ) return false;

        for (const rect of coveringRects) {

            if (
                centerX >= rect.left - 3 &&
                centerX <= rect.right + 3 &&
                centerY >= rect.top - 3 &&
                centerY <= rect.bottom + 3
            ) return false;

        }

        return true;

    }

    function renderCityLights() {

        if (!cityContext) return;

        cityContext.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        windows.forEach(function (item) {

            if (item.lit === item.initiallyLit) return;

            cityContext.putImageData(
                item.lit ? item.brightPatch : item.darkPatch,
                item.x,
                item.y
            );

        });

    }

    /* =================================================
       BÜROBELEUCHTUNG STEUERN
       ================================================= */

    function chooseDistributedWindow(items, selected) {

        if (!items.length) return null;

        const distributed = items.filter(

            item => selected.every(function (other) {

                return Math.hypot(
                    item.x - other.x,
                    item.y - other.y
                ) > 32;

            })

        );

        return randomItem(
            distributed.length ? distributed : items
        );

    }

    function changeSingleWindows() {

        if (!windows.length) return;

        updateVisibilityCache();

        const now = Date.now();

        const visibleWindows =
            windows.filter(isWindowVisible);

        const available = visibleWindows.filter(

            item =>
                now - item.changedAt >
                cityLighting.singleWindowHoldTime

        );

        if (!available.length) return;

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

        const numberOfChanges =
            Math.min(requestedChanges, available.length);

        const selected = [];

        for (let n = 0; n < numberOfChanges; n++) {

            let candidates = available.filter(
                item => !selected.includes(item)
            );

            if (!candidates.length) break;

            const desiredState = n % 2 === 0;

            const oppositeState = candidates.filter(
                item => item.lit !== desiredState
            );

            if (oppositeState.length) {
                candidates = oppositeState;
            }

            if (restoreMode) {

                const restoreCandidates = candidates.filter(
                    item => item.lit !== item.initiallyLit
                );

                if (restoreCandidates.length) {
                    candidates = restoreCandidates;
                }

            }

            const item = chooseDistributedWindow(
                candidates,
                selected
            );

            if (!item) break;

            item.lit = !item.lit;
            item.changedAt = now;

            selected.push(item);

        }

        if (selected.length) {
            renderCityLights();
        }

    }

    function changeFloor() {

        if (!floors.length) return;

        updateVisibilityCache();

        const now = Date.now();

        const candidates = floors.filter(floor => {

            const visible =
                floor.filter(isWindowVisible);

            const sufficientlyVisible =
                visible.length >=
                Math.max(3, Math.ceil(floor.length * 0.5));

            const ready = floor.every(

                item =>
                    now - item.changedAt >
                    cityLighting.floorHoldTime

            );

            return sufficientlyVisible && ready;

        });

        if (!candidates.length) return;

        const floor = randomItem(candidates);

        const currentlyLit =
            floor.filter(item => item.lit).length;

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

        renderCityLights();

    }

    function scheduleSingleWindow(firstRun = false) {

        clearTimeout(singleWindowTimer);

        if (
            document.hidden ||
            reducedMotion.matches
        ) return;

        const delay = firstRun

            ? randomBetween(800, 1400)

            : randomBetween(
                cityLighting.singleWindowDelayMin,
                cityLighting.singleWindowDelayMax
            );

        singleWindowTimer = setTimeout(function () {

            changeSingleWindows();

            scheduleSingleWindow();

        }, delay);

    }

    function scheduleFloor(firstRun = false) {

        clearTimeout(floorTimer);

        if (
            document.hidden ||
            reducedMotion.matches
        ) return;

        const delay = firstRun

            ? randomBetween(5000, 8000)

            : randomBetween(
                cityLighting.floorDelayMin,
                cityLighting.floorDelayMax
            );

        floorTimer = setTimeout(function () {

            changeFloor();

            scheduleFloor();

        }, delay);

    }

    function startCityAnimations(firstRun = false) {

        if (
            !cityReady ||
            document.hidden ||
            reducedMotion.matches
        ) return;

        scheduleSingleWindow(firstRun);

        scheduleFloor(firstRun);

    }

    function stopCityAnimations() {

        clearTimeout(singleWindowTimer);
        clearTimeout(floorTimer);

        singleWindowTimer = null;
        floorTimer = null;

    }

    function initializeCity() {

        cityScheduled = false;

        if (
            cityReady ||
            !skylineImage ||
            !cityCanvas ||
            !skylineImage.naturalWidth ||
            document.hidden ||
            reducedMotion.matches
        ) return;

        try {

            cityCanvas.width = canvasWidth;
            cityCanvas.height = canvasHeight;

            cityContext = cityCanvas.getContext("2d", {
                alpha: true
            });

            if (!cityContext) return;

            prepareWindows();

            cityReady = true;

            visibilityCache = null;

            renderCityLights();

            startCityAnimations(true);

        } catch (error) {

            console.warn(
                "SoundGate: Fensterbeleuchtung",
                error
            );

        }

    }

    function scheduleCityInitialization() {

        if (
            cityReady ||
            cityScheduled ||
            document.hidden ||
            reducedMotion.matches ||
            !skylineImage ||
            !skylineImage.naturalWidth
        ) return;

        cityScheduled = true;

        window.setTimeout(function () {

            if (typeof requestIdleCallback === "function") {

                requestIdleCallback(
                    initializeCity,
                    { timeout: 1500 }
                );

            } else {

                initializeCity();

            }

        }, 650);

    }

    /* =================================================
       BILDSCHIRMFORMAT
       ================================================= */

    function updateSceneLayout() {

        const root = document.documentElement;

        if (landscapeFormat.matches) {

            root.style.setProperty(
                "--shoreline",
                "88%"
            );

        } else {

            root.style.removeProperty("--shoreline");

        }

    }

    /* =================================================
       SOUNDGATE – DREISTUFIGE BEDIENMECHANIK
       ================================================= */

    const soundgateContainer =
        document.getElementById("soundgate");

    const soundgateHeader =
        document.getElementById("soundgate-header");

    const logoContainer =
        document.getElementById("logo-container");

    const soundgateGrips =
        document.getElementById("soundgate-grips");

    const primaryGrips =
        document.getElementById("primary-grips");

    const playerToggle =
        document.getElementById("player-toggle");

    const platformToggle =
        document.getElementById("platform-toggle");

    const presentationToggle =
        document.getElementById("presentation-toggle");

    const platformNavigation =
        document.getElementById("platform-navigation");

    const featuredRelease =
        document.getElementById("featured-release");

    const platformVideoContainer =
        featuredRelease
            ? featuredRelease.querySelector(".video-container")
            : null;

    const socialMedia =
        document.getElementById("social-media");

    const soundgateFooter =
        document.getElementById("soundgate-footer");

    const playerParts = Array.from(
        document.querySelectorAll("[data-player-part]")
    );

    /* =================================================
       ANIMATIONSZEITEN
       ================================================= */

    const platformMotionDuration = 2000;
    const presentationMotionDuration = 2800;

    const formationDuration = 1500;
    const dissolveDuration = 1200;

    /* =================================================
       AUSGANGSZUSTAND – PRÄSENTATIONSANSICHT
       ================================================= */

    let startScreenActive = true;

    let playerCollapsed = true;
    let platformCollapsed = true;

    let presentationActive = true;

    let playerMoving = false;
    let platformMoving = false;
    let presentationMoving = false;

    let platformMotionReady = false;

    let playerMotionTimer = null;
    let platformMotionTimer = null;
    let presentationMotionTimer = null;

    let platformLayoutFrame = null;
    let platformLayoutReleaseFrame = null;
    let platformResizeObserver = null;

    let presentationLabel = null;

    let presentationGripState = "hidden";

    let particleCanvas = null;
    let particleContext = null;

    let particleFrame = null;
    let particleTimer = null;

    let particleSequence = 0;

    let scrollFrame = null;

    let lastPlatformGeometry = "";

    /* =================================================
       HILFSFUNKTIONEN
       ================================================= */

    function setRegionAvailable(element, available) {

        if (!element) return;

        if (available) {

            element.removeAttribute("inert");

            element.removeAttribute("aria-hidden");

        } else {

            element.setAttribute("inert", "");

            element.setAttribute("aria-hidden", "true");

        }

    }

    function focusWithoutScroll(element) {

        if (!element) return;

        try {

            element.focus({ preventScroll: true });

        } catch (error) {

            element.focus();

        }

    }

    function getLayoutOffset(element, ancestor) {

        let x = 0;
        let y = 0;

        let current = element;

        while (current && current !== ancestor) {

            x += current.offsetLeft;
            y += current.offsetTop;

            current = current.offsetParent;

        }

        return { x, y };

    }

    /* =================================================
       GEOMETRIE DER BEDIENMECHANIK

       Die Seitenhöhe ist flexibel.
       Alle Positionen werden anhand der tatsächlichen
       Layoutgröße und Bildschirmposition berechnet.
       ================================================= */

    function updatePlatformGeometry(force = false) {

        if (
            !platformMotionReady ||
            !soundgateContainer ||
            !soundgateHeader ||
            !soundgateGrips ||
            !featuredRelease ||
            !platformVideoContainer ||
            !platformNavigation ||
            !logoContainer
        ) return;

        const wide = landscapeFormat.matches;

        const mainRect =
            soundgateContainer.getBoundingClientRect();

        const background =
            document.getElementById("soundgate-background");

        const viewportWidth =
            document.documentElement.clientWidth ||
            window.innerWidth;

        const viewportHeight = Math.min(

            window.innerHeight,

            background && background.offsetHeight
                ? background.offsetHeight
                : window.innerHeight

        );

        const releaseOffset =
            getLayoutOffset(
                featuredRelease,
                soundgateContainer
            );

        const videoOffset =
            getLayoutOffset(
                platformVideoContainer,
                soundgateContainer
            );

        const navigationOffset =
            getLayoutOffset(
                platformNavigation,
                soundgateContainer
            );

        const headerOffset =
            getLayoutOffset(
                soundgateHeader,
                soundgateContainer
            );

        const videoHeight =
            platformVideoContainer.offsetHeight;

        const videoWidth =
            featuredRelease.offsetWidth;

        const videoRight =
            releaseOffset.x + videoWidth;

        const videoCenter =
            videoOffset.y + videoHeight / 2;

        const clipOffset = Math.max(
            0,
            navigationOffset.x - videoRight
        );

        const playerTravelX =
            videoWidth + 28;

        const playerTop = socialMedia

            ? getLayoutOffset(
                socialMedia,
                soundgateContainer
            ).y

            : releaseOffset.y;

        const playerBottom =
            releaseOffset.y +
            featuredRelease.offsetHeight;

        const gripOffset =
            getLayoutOffset(
                soundgateGrips,
                soundgateContainer
            );

        /*
         * HOCHFORMAT:
         * Obere Einheit fährt nach unten.
         * Untere Einheit fährt nach oben.
         */

        const gripCenterY =
            gripOffset.y + primaryGrips.offsetHeight / 2;

        const playerTravelY = Math.max(

            1,

            gripCenterY - playerTop + 12,

            playerBottom - playerTop + 12

        );

        const navigationBottom =
            navigationOffset.y +
            platformNavigation.offsetHeight;

        const platformPortraitTravel = Math.max(

            1,

            navigationBottom - gripCenterY + 12

        );

        /* =============================================
           PROPORTIONALE LOGOVERGRÖSSERUNG
           ============================================= */

        const originalHeaderWidth =
            soundgateHeader.offsetWidth;

        const originalHeaderHeight =
            soundgateHeader.offsetHeight;

        const originalLogoWidth = Math.max(
            1,
            logoContainer.offsetWidth
        );

        if (
            originalHeaderWidth <= 0 ||
            originalHeaderHeight <= 0
        ) return;

        const originalCenterX =
            mainRect.left +
            headerOffset.x +
            originalHeaderWidth / 2;

        const originalCenterY =
            mainRect.top +
            headerOffset.y +
            originalHeaderHeight / 2;

        const targetCenterX =
            viewportWidth / 2;

        const targetCenterY =
            viewportHeight * 0.46;

        const targetLogoWidth =
            viewportWidth * (wide ? 0.65 : 0.82);

        const targetHeaderHeight =
            viewportHeight * (wide ? 0.48 : 0.43);

        const presentationScale = Math.max(

            0.5,

            Math.min(
                3,
                targetLogoWidth / originalLogoWidth,
                targetHeaderHeight / originalHeaderHeight
            )

        );

        const presentationX =
            targetCenterX - originalCenterX;

        const presentationY =
            targetCenterY - originalCenterY;

        const geometry = [

            wide,

            viewportWidth,
            viewportHeight,

            mainRect.top,
            mainRect.left,

            videoWidth,
            videoHeight,
            videoCenter,
            videoRight,

            clipOffset,

            playerTravelX,
            playerTravelY,
            platformPortraitTravel,

            originalHeaderWidth,
            originalHeaderHeight,
            originalLogoWidth,

            gripOffset.x,
            gripOffset.y,

            presentationX,
            presentationY,
            presentationScale

        ].join("|");

        if (!force && geometry === lastPlatformGeometry) {
            return;
        }

        lastPlatformGeometry = geometry;

        soundgateContainer.style.setProperty(
            "--platform-video-height",
            videoHeight + "px"
        );

        soundgateContainer.style.setProperty(
            "--platform-clip-offset",
            clipOffset + "px"
        );

        soundgateContainer.style.setProperty(
            "--player-travel-x",
            playerTravelX + "px"
        );

        soundgateContainer.style.setProperty(
            "--player-travel-y",
            playerTravelY + "px"
        );

        soundgateContainer.style.setProperty(
            "--platform-portrait-travel",
            platformPortraitTravel + "px"
        );

        soundgateContainer.style.setProperty(
            "--grip-x",
            videoRight + 4 + "px"
        );

        soundgateContainer.style.setProperty(
            "--grip-y",
            videoCenter + "px"
        );

        soundgateContainer.style.setProperty(
            "--presentation-x",
            presentationX + "px"
        );

        soundgateContainer.style.setProperty(
            "--presentation-y",
            presentationY + "px"
        );

        soundgateContainer.style.setProperty(
            "--presentation-scale",
            String(presentationScale)
        );

        /* =============================================
           START-GRIFF UNTER DEM VERGRÖSSERTEN LOGO
           ============================================= */

        const gripBounds =
            soundgateGrips.getBoundingClientRect();

        const originalGripX =
            gripBounds.left +
            gripBounds.width / 2;

        const originalGripY =
            gripBounds.top +
            (wide ? gripBounds.height + 4 : 25) +
            9;

        const scaledHeaderHeight =
            originalHeaderHeight * presentationScale;

        const startTargetY = Math.min(

            viewportHeight - 20,

            targetCenterY +
            scaledHeaderHeight / 2 +
            24

        );

        soundgateContainer.style.setProperty(

            "--start-grip-offset-x",

            (targetCenterX - originalGripX) + "px"

        );

        soundgateContainer.style.setProperty(

            "--start-grip-offset-y",

            (startTargetY - originalGripY) + "px"

        );

        visibilityCache = null;

    }

    /* =================================================
       START-BUTTON – BESCHRIFTUNG
       ================================================= */

    function initializeStartLabel() {

        if (
            !presentationToggle ||
            presentationLabel
        ) return;

        presentationLabel =
            presentationToggle.querySelector(
                ".presentation-start-label"
            );

        if (presentationLabel) return;

        presentationLabel =
            document.createElement("span");

        presentationLabel.className =
            "presentation-start-label";

        presentationLabel.textContent = "START";

        presentationLabel.setAttribute(
            "aria-hidden",
            "true"
        );

        presentationToggle.appendChild(
            presentationLabel
        );

    }

    /* =================================================
       GRIFFZUSTÄNDE
       ================================================= */

    function updateGripStates() {

        if (!soundgateContainer) return;

        soundgateContainer.dataset.startState =
            startScreenActive ? "intro" : "started";

        soundgateContainer.dataset.playerState =
            playerCollapsed ? "collapsed" : "expanded";

        soundgateContainer.dataset.platformState =
            platformCollapsed ? "collapsed" : "expanded";

        soundgateContainer.dataset.presentationState =
            presentationActive ? "active" : "inactive";

        if (playerToggle) {

            const label = playerCollapsed

                ? "Musikplayer und Social Media ausfahren"

                : "Musikplayer und Social Media einfahren";

            playerToggle.setAttribute(
                "aria-expanded",
                String(!playerCollapsed)
            );

            playerToggle.setAttribute("aria-label", label);

            playerToggle.title = label;

        }

        if (platformToggle) {

            const label = platformCollapsed

                ? "Musikplattformen ausfahren"

                : "Musikplattformen einfahren";

            platformToggle.setAttribute(
                "aria-expanded",
                String(!platformCollapsed)
            );

            platformToggle.setAttribute("aria-label", label);

            platformToggle.title = label;

        }

        if (presentationToggle) {

            const label = startScreenActive

                ? "SoundGate starten"

                : presentationActive

                    ? "Präsentationsmodus verlassen"

                    : "Präsentationsmodus aktivieren";

            presentationToggle.setAttribute(
                "aria-label",
                label
            );

            presentationToggle.setAttribute(
                "aria-pressed",
                String(
                    presentationActive &&
                    !startScreenActive
                )
            );

            presentationToggle.title = label;

        }

    }

    /* =================================================
       HAUPTGRIFFE – ABWECHSELNDE LICHTIMPULSE
       ================================================= */

    function restartGripPulses() {

        if (
            reducedMotion.matches ||
            !primaryGrips ||
            !playerToggle ||
            !platformToggle
        ) return;

        const underlights = [

            platformToggle.querySelector(
                ".platform-toggle-underlight"
            ),

            playerToggle.querySelector(
                ".platform-toggle-underlight"
            )

        ].filter(Boolean);

        underlights.forEach(function (element) {

            element.style.animation = "none";

        });

        void primaryGrips.offsetHeight;

        underlights.forEach(function (element) {

            element.style.removeProperty("animation");

        });

    }

    /* =================================================
       INTERAKTIONEN WÄHREND DER FAHRT SPERREN
       ================================================= */

    function updateMechanismAvailability() {

        const primaryAvailable =
            !startScreenActive &&
            !presentationActive &&
            !presentationMoving;

        setRegionAvailable(
            primaryGrips,
            primaryAvailable
        );

        playerParts.forEach(function (part) {

            setRegionAvailable(

                part,

                !playerCollapsed &&
                !playerMoving &&
                !presentationActive

            );

        });

        setRegionAvailable(

            platformNavigation,

            !platformCollapsed &&
            !platformMoving &&
            !presentationActive

        );

        if (soundgateFooter) {

            if (presentationActive) {

                soundgateFooter.setAttribute(
                    "aria-hidden",
                    "true"
                );

            } else {

                soundgateFooter.removeAttribute(
                    "aria-hidden"
                );

            }

        }

        if (playerToggle) {

            playerToggle.toggleAttribute(
                "aria-busy",
                playerMoving
            );

            if (playerMoving) {
                playerToggle.setAttribute("aria-busy", "true");
            }

        }

        if (platformToggle) {

            platformToggle.toggleAttribute(
                "aria-busy",
                platformMoving
            );

            if (platformMoving) {
                platformToggle.setAttribute("aria-busy", "true");
            }

        }

        if (presentationToggle) {

            const available =
                !presentationMoving &&
                !playerMoving &&
                !platformMoving &&
                presentationGripState === "formed";

            presentationToggle.disabled = !available;

            if (available) {

                presentationToggle.removeAttribute(
                    "aria-busy"
                );

            } else {

                presentationToggle.setAttribute(
                    "aria-busy",
                    "true"
                );

            }

        }

    }

    /* =================================================
       PRÄSENTATIONSGRIFF – PARTIKELFLÄCHE
       ================================================= */

    function initializeParticleCanvas() {

        if (!presentationToggle) return false;

        if (
            particleCanvas &&
            particleContext
        ) return true;

        particleCanvas =
            document.createElement("canvas");

        particleCanvas.className =
            "presentation-particles";

        particleCanvas.setAttribute(
            "aria-hidden",
            "true"
        );

        const ratio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        particleCanvas.width =
            Math.round(180 * ratio);

        particleCanvas.height =
            Math.round(100 * ratio);

        particleContext =
            particleCanvas.getContext("2d", {
                alpha: true
            });

        if (!particleContext) {

            particleCanvas = null;

            return false;

        }

        particleContext.setTransform(
            ratio, 0,
            0, ratio,
            0, 0
        );

        particleCanvas.hidden = true;

        presentationToggle.appendChild(
            particleCanvas
        );

        return true;

    }

    function stopGripParticles() {

        particleSequence++;

        if (particleFrame !== null) {

            cancelAnimationFrame(particleFrame);

            particleFrame = null;

        }

        clearTimeout(particleTimer);

        particleTimer = null;

        if (particleContext) {

            particleContext.clearRect(
                0, 0, 180, 100
            );

        }

        if (particleCanvas) {
            particleCanvas.hidden = true;
        }

    }

    /* =================================================
       LICHTFRAGMENTE ERZEUGEN
       ================================================= */

    function createGripParticles() {

        const particles = [];

        const centerX = 90;
        const centerY = 50;

        const halfWidth =
            presentationToggle.offsetWidth / 2 || 24;

        const halfHeight =
            presentationToggle.offsetHeight / 2 || 9;

        const colors = [

            "202,237,255",
            "152,216,255",
            "93,182,255",
            "221,243,255",
            "131,166,209"

        ];

        for (let i = 0; i < 100; i++) {

            const angle =
                randomBetween(0, Math.PI * 2);

            const radius =
                randomBetween(24, 76);

            let targetX = randomBetween(
                -halfWidth + 2,
                halfWidth - 2
            );

            let targetY = randomBetween(
                -halfHeight + 2,
                halfHeight - 2
            );

            if (i % 3 === 0) {

                if (Math.random() < 0.5) {

                    targetY =
                        (Math.random() < 0.5 ? -1 : 1) *
                        (halfHeight - 1);

                } else {

                    targetX =
                        (Math.random() < 0.5 ? -1 : 1) *
                        (halfWidth - 1);

                }

            }

            particles.push({

                sourceX:
                    centerX + Math.cos(angle) * radius,

                sourceY:
                    centerY + Math.sin(angle) * radius * 0.56,

                targetX:
                    centerX + targetX,

                targetY:
                    centerY + targetY,

                size:
                    randomBetween(0.8, 2.1),

                delay:
                    randomBetween(0, 0.36),

                color:
                    randomItem(colors),

                twinkle:
                    randomBetween(0, Math.PI * 2),

                brightness:
                    randomBetween(0.40, 0.95)

            });

        }

        return particles;

    }

    function easeParticle(value) {

        return value * value * (3 - 2 * value);

    }

    /* =================================================
       LICHTFRAGMENTE – FORMIERUNG UND AUFLÖSUNG
       ================================================= */

    function animateGripParticles(
        direction,
        duration,
        callback
    ) {

        stopGripParticles();

        if (
            reducedMotion.matches ||
            document.hidden
        ) {

            callback();

            return;

        }

        const sequence = particleSequence;

        if (!initializeParticleCanvas()) {

            particleTimer = window.setTimeout(function () {

                if (sequence !== particleSequence) return;

                particleTimer = null;

                callback();

            }, duration);

            return;

        }

        particleCanvas.hidden = false;

        const particles =
            createGripParticles();

        const startTime =
            performance.now();

        let completed = false;

        function finish() {

            if (
                completed ||
                sequence !== particleSequence
            ) return;

            completed = true;

            if (particleFrame !== null) {

                cancelAnimationFrame(particleFrame);

                particleFrame = null;

            }

            clearTimeout(particleTimer);

            particleTimer = null;

            particleContext.clearRect(
                0, 0, 180, 100
            );

            particleCanvas.hidden = true;

            callback();

        }

        function render(timestamp) {

            if (
                sequence !== particleSequence ||
                completed
            ) return;

            const progress = clamp(

                (timestamp - startTime) / duration,

                0,
                1

            );

            particleContext.clearRect(
                0, 0, 180, 100
            );

            particleContext.globalCompositeOperation =
                "lighter";

            particles.forEach(function (particle) {

                const localProgress = clamp(

                    (progress - particle.delay) /
                    (1 - particle.delay),

                    0,
                    1

                );

                const eased =
                    easeParticle(localProgress);

                const forming =
                    direction === "forming";

                const travel =
                    forming ? eased : 1 - eased;

                const x =
                    particle.sourceX +
                    (particle.targetX - particle.sourceX) *
                    travel;

                const y =
                    particle.sourceY +
                    (particle.targetY - particle.sourceY) *
                    travel;

                const pulse =
                    0.80 +
                    Math.sin(
                        progress * 12 + particle.twinkle
                    ) * 0.20;

                const envelope = forming

                    ? Math.sin(Math.PI * localProgress)

                    : Math.pow(1 - localProgress, 0.8);

                const fadeIn = clamp(
                    localProgress * 8,
                    0,
                    1
                );

                const alpha = clamp(

                    envelope *
                    fadeIn *
                    particle.brightness *
                    pulse,

                    0,
                    1

                );

                if (alpha <= 0.01) return;

                particleContext.shadowBlur = 3;

                particleContext.shadowColor =
                    `rgba(${particle.color},${alpha})`;

                particleContext.fillStyle =
                    `rgba(${particle.color},${alpha})`;

                particleContext.fillRect(
                    x,
                    y,
                    particle.size,
                    particle.size
                );

            });

            particleContext.shadowBlur = 0;

            particleContext.globalCompositeOperation =
                "source-over";

            if (progress >= 1) {

                finish();

            } else {

                particleFrame =
                    requestAnimationFrame(render);

            }

        }

        particleFrame =
            requestAnimationFrame(render);

        particleTimer = window.setTimeout(
            finish,
            duration + 40
        );

    }

    /* =================================================
       PRÄSENTATIONSGRIFF – SICHTBARKEIT
       ================================================= */

    function finishPresentationGrip(visible) {

        stopGripParticles();

        if (!presentationToggle) return;

        presentationGripState =
            visible ? "formed" : "hidden";

        presentationToggle.dataset.formationState =
            presentationGripState;

        presentationToggle.hidden = !visible;

        updateMechanismAvailability();

        invalidateVisibilityCache();

    }

    function formPresentationGrip() {

        if (!presentationToggle) return;

        if (
            presentationGripState === "formed" ||
            presentationGripState === "forming"
        ) return;

        stopGripParticles();

        presentationToggle.hidden = false;

        presentationGripState = "forming";

        presentationToggle.dataset.formationState =
            "forming";

        updateMechanismAvailability();

        if (reducedMotion.matches) {

            finishPresentationGrip(true);

            return;

        }

        animateGripParticles(
            "forming",
            formationDuration,
            function () {

                finishPresentationGrip(
                    playerCollapsed &&
                    platformCollapsed
                );

            }
        );

    }

    function dissolvePresentationGrip() {

        if (!presentationToggle) return;

        if (
            presentationGripState === "hidden" ||
            presentationGripState === "dissolving"
        ) return;

        stopGripParticles();

        presentationGripState = "dissolving";

        presentationToggle.dataset.formationState =
            "dissolving";

        updateMechanismAvailability();

        if (reducedMotion.matches) {

            finishPresentationGrip(false);

            return;

        }

        animateGripParticles(
            "dissolving",
            dissolveDuration,
            function () {

                finishPresentationGrip(false);

                synchronizePresentationGrip();

            }
        );

    }

    function synchronizePresentationGrip() {

        if (!platformMotionReady) return;

        if (
            startScreenActive ||
            presentationActive ||
            presentationMoving
        ) {

            if (presentationGripState !== "formed") {

                finishPresentationGrip(true);

            }

            return;

        }

        const bothCollapsed =
            playerCollapsed &&
            platformCollapsed;

        if (
            bothCollapsed &&
            !playerMoving &&
            !platformMoving
        ) {

            formPresentationGrip();

        } else if (!bothCollapsed) {

            dissolvePresentationGrip();

        }

        updateMechanismAvailability();

    }

    /* =================================================
       OBERE / LINKE EINHEIT – FAHRBEWEGUNG ABSCHLIESSEN
       ================================================= */

    function finishPlayerMotion() {

        clearTimeout(playerMotionTimer);

        playerMotionTimer = null;

        playerMoving = false;

        soundgateContainer.classList.remove(
            "is-player-moving"
        );

        updateMechanismAvailability();

        synchronizePresentationGrip();

        invalidateVisibilityCache();

    }

    /* =================================================
       OBERE / LINKE EINHEIT EIN- UND AUSFAHREN
       ================================================= */

    function togglePlayerGroup() {

        if (
            !platformMotionReady ||
            startScreenActive ||
            presentationActive ||
            presentationMoving ||
            playerMoving
        ) return;

        clearPendingNavigation();

        updatePlatformGeometry();

        playerMoving = true;

        soundgateContainer.classList.add(
            "is-player-moving"
        );

        if (playerParts.some(

            part => part.contains(
                document.activeElement
            )

        )) {

            focusWithoutScroll(playerToggle);

        }

        playerCollapsed = !playerCollapsed;

        updateGripStates();

        updateMechanismAvailability();

        synchronizePresentationGrip();

        visibilityCache = null;

        if (reducedMotion.matches) {

            finishPlayerMotion();

        } else {

            playerMotionTimer = window.setTimeout(
                finishPlayerMotion,
                platformMotionDuration + 30
            );

        }

    }

    /* =================================================
       UNTERE / RECHTE EINHEIT – FAHRT ABSCHLIESSEN
       ================================================= */

    function finishPlatformMotion() {

        clearTimeout(platformMotionTimer);

        platformMotionTimer = null;

        platformMoving = false;

        soundgateContainer.classList.remove(
            "is-platform-moving"
        );

        updateMechanismAvailability();

        synchronizePresentationGrip();

        invalidateVisibilityCache();

    }

    /* =================================================
       UNTERE / RECHTE EINHEIT EIN- UND AUSFAHREN
       ================================================= */

    function togglePlatformNavigation() {

        if (
            !platformMotionReady ||
            startScreenActive ||
            presentationActive ||
            presentationMoving ||
            platformMoving
        ) return;

        clearPendingNavigation();

        updatePlatformGeometry();

        platformMoving = true;

        soundgateContainer.classList.add(
            "is-platform-moving"
        );

        if (
            platformNavigation.contains(
                document.activeElement
            )
        ) {

            focusWithoutScroll(platformToggle);

        }

        platformCollapsed = !platformCollapsed;

        updateGripStates();

        updateMechanismAvailability();

        synchronizePresentationGrip();

        visibilityCache = null;

        if (reducedMotion.matches) {

            finishPlatformMotion();

        } else {

            platformMotionTimer = window.setTimeout(
                finishPlatformMotion,
                platformMotionDuration + 30
            );

        }

    }

    /* =================================================
       PRÄSENTATIONSMODUS – ANIMATION ABSCHLIESSEN
       ================================================= */

    function finishPresentationMotion() {

        clearTimeout(presentationMotionTimer);

        presentationMotionTimer = null;

        presentationMoving = false;

        soundgateContainer.classList.remove(
            "is-presentation-moving"
        );

        updateMechanismAvailability();

        synchronizePresentationGrip();

        if (!presentationActive) {

            restartGripPulses();

        }

        invalidateVisibilityCache();

    }

    /* =================================================
       START – SOUNDGATE ÖFFNEN
       ================================================= */

    function openSoundGate() {

        if (
            !platformMotionReady ||
            !startScreenActive ||
            presentationMoving
        ) return;

        updatePlatformGeometry(true);

        clearPendingNavigation();

        presentationMoving = true;

        soundgateContainer.classList.add(
            "is-presentation-moving"
        );

        startScreenActive = false;

        presentationActive = false;

        playerCollapsed = true;
        platformCollapsed = true;

        updateGripStates();

        updateMechanismAvailability();

        visibilityCache = null;

        if (reducedMotion.matches) {

            finishPresentationMotion();

        } else {

            presentationMotionTimer = window.setTimeout(
                finishPresentationMotion,
                presentationMotionDuration + 30
            );

        }

    }

    /* =================================================
       PRÄSENTATIONSMODUS EIN- UND AUSFAHREN
       ================================================= */

    function togglePresentation() {

        if (!platformMotionReady) return;

        if (startScreenActive) {

            openSoundGate();

            return;

        }

        if (
            presentationMoving ||
            playerMoving ||
            platformMoving ||
            !playerCollapsed ||
            !platformCollapsed ||
            presentationGripState !== "formed"
        ) return;

        clearPendingNavigation();

        updatePlatformGeometry(true);

        presentationMoving = true;

        soundgateContainer.classList.add(
            "is-presentation-moving"
        );

        if (
            primaryGrips.contains(
                document.activeElement
            )
        ) {

            focusWithoutScroll(presentationToggle);

        }

        presentationActive = !presentationActive;

        updateGripStates();

        updateMechanismAvailability();

        visibilityCache = null;

        if (reducedMotion.matches) {

            finishPresentationMotion();

        } else {

            presentationMotionTimer = window.setTimeout(
                finishPresentationMotion,
                presentationMotionDuration + 30
            );

        }

    }

    /* =================================================
       BILDSCHIRMFORMAT UND GRÖSSENWECHSEL
       ================================================= */

    function refreshPlatformLayout() {

        if (!platformMotionReady) return;

        if (platformLayoutFrame !== null) {

            cancelAnimationFrame(platformLayoutFrame);

        }

        platformLayoutFrame =
            requestAnimationFrame(function () {

                platformLayoutFrame = null;

                soundgateContainer.classList.add(
                    "is-layout-updating"
                );

                updatePlatformGeometry(true);

                updateGripStates();

                if (playerMoving) {
                    finishPlayerMotion();
                }

                if (platformMoving) {
                    finishPlatformMotion();
                }

                if (presentationMoving) {
                    finishPresentationMotion();
                }

                updateMechanismAvailability();

                void soundgateContainer.offsetHeight;

                if (platformLayoutReleaseFrame !== null) {

                    cancelAnimationFrame(
                        platformLayoutReleaseFrame
                    );

                }

                platformLayoutReleaseFrame =
                    requestAnimationFrame(function () {

                        platformLayoutReleaseFrame = null;

                        soundgateContainer.classList.remove(
                            "is-layout-updating"
                        );

                        invalidateVisibilityCache();

                    });

            });

    }

    /* =================================================
       VARIABLE SEITENHÖHE – SCROLLPOSITION
       ================================================= */

    function handleScroll() {

        visibilityCache = null;

        if (!platformMotionReady) return;

        if (
            !presentationActive ||
            presentationMoving ||
            playerMoving ||
            platformMoving
        ) return;

        if (scrollFrame !== null) return;

        scrollFrame = requestAnimationFrame(function () {

            scrollFrame = null;

            if (
                !presentationActive ||
                presentationMoving
            ) return;

            soundgateContainer.classList.add(
                "is-layout-updating"
            );

            updatePlatformGeometry(true);

            void soundgateContainer.offsetHeight;

            if (platformLayoutReleaseFrame !== null) {

                cancelAnimationFrame(
                    platformLayoutReleaseFrame
                );

            }

            platformLayoutReleaseFrame =
                requestAnimationFrame(function () {

                    platformLayoutReleaseFrame = null;

                    soundgateContainer.classList.remove(
                        "is-layout-updating"
                    );

                    invalidateVisibilityCache();

                });

        });

    }

    window.addEventListener(
        "scroll",
        handleScroll,
        { passive: true }
    );

    /* =================================================
       SOUNDGATE – STARTANSICHT INITIALISIEREN
       ================================================= */

    function initializePlatformMotion() {

        if (
            platformMotionReady ||
            !soundgateContainer ||
            !soundgateHeader ||
            !soundgateGrips ||
            !primaryGrips ||
            !playerToggle ||
            !platformToggle ||
            !presentationToggle ||
            !platformNavigation ||
            !featuredRelease ||
            !platformVideoContainer
        ) return;

        startScreenActive = true;

        playerCollapsed = true;
        platformCollapsed = true;

        presentationActive = true;

        playerMoving = false;
        platformMoving = false;
        presentationMoving = false;

        soundgateContainer.classList.add(
            "is-layout-updating"
        );

        initializeStartLabel();

        soundgateGrips.hidden = false;

        presentationToggle.hidden = false;

        presentationGripState = "formed";

        presentationToggle.dataset.formationState =
            "formed";

        platformMotionReady = true;

        updateGripStates();

        updateMechanismAvailability();

        soundgateContainer.classList.add(
            "platform-motion-ready"
        );

        updatePlatformGeometry(true);

        playerToggle.addEventListener(
            "click",
            togglePlayerGroup
        );

        platformToggle.addEventListener(
            "click",
            togglePlatformNavigation
        );

        presentationToggle.addEventListener(
            "click",
            togglePresentation
        );

        /* =============================================
           VARIABLE GRÖSSE OHNE PLAYER-NEULADEN
           ============================================= */

        if (typeof ResizeObserver === "function") {

            platformResizeObserver =
                new ResizeObserver(function () {

                    if (
                        playerMoving ||
                        platformMoving ||
                        presentationMoving
                    ) return;

                    updatePlatformGeometry();

                });

            platformResizeObserver.observe(
                featuredRelease
            );

            platformResizeObserver.observe(
                platformNavigation
            );

            platformResizeObserver.observe(
                soundgateHeader
            );

            platformResizeObserver.observe(
                soundgateContainer
            );

            if (socialMedia) {

                platformResizeObserver.observe(
                    socialMedia
                );

            }

        }

        if (landscapeFormat.addEventListener) {

            landscapeFormat.addEventListener(
                "change",
                refreshPlatformLayout
            );

        } else if (landscapeFormat.addListener) {

            landscapeFormat.addListener(
                refreshPlatformLayout
            );

        }

        if (document.fonts && document.fonts.ready) {

            document.fonts.ready.then(function () {

                if (
                    playerMoving ||
                    platformMoving ||
                    presentationMoving
                ) return;

                refreshPlatformLayout();

            });

        }

        void soundgateContainer.offsetHeight;

        refreshPlatformLayout();

    }

    /* =================================================
       R.M.B. – VISUELLE EFFEKTE
       ================================================= */

    const sceneStyle =
        document.createElement("style");

    sceneStyle.textContent = `

        #logo-container {
            height: auto;
            justify-content: flex-start;
        }

        #diamond-stage {
            width: 48.3%;
            height: auto;
            aspect-ratio: 720 / 398;
        }

        #diamond-rotor {
            width: 100%;
            height: 100%;
            position: absolute;
            inset: 0;
            transform: none !important;
            animation: none !important;
            visibility: visible;
        }

        #rmb-diamond {
            width: 100%;
            height: 100%;
            object-fit: contain;
            filter: drop-shadow(
                0 0 4px rgba(100, 203, 255, .36)
            );
        }

        #rmb-logo,
        .rmb-wordmark {
            height: auto;
            width: 100%;
            margin-top: -2.3%;
        }

        #diamond-3d,
        #diamond-sparkle {
            display: none !important;
        }

        .sg-gem-glints {
            position: absolute;
            inset: 0;
            z-index: 5;
            pointer-events: none;
            mix-blend-mode: screen;
            overflow: visible;
        }

        .sg-gem-glints[hidden] {
            display: none;
        }

        .sg-gem-glint {
            position: absolute;
            width: 34%;
            aspect-ratio: 1;
            opacity: 0;

            transform: translate(-50%, -50%);

            background:
                url("images/logo/rmb-funkeln.webp")
                center / contain no-repeat;

            filter:
                brightness(1.75)
                drop-shadow(
                    0 0 3px rgba(115, 210, 255, .9)
                );
        }

        .sg-gem-glint::before {
            content: "";
            position: absolute;
            inset: 14%;

            background:

                radial-gradient(
                    ellipse 50% 2.6% at center,
                    #ffffff 0%,
                    #dff6ff 20%,
                    rgba(130, 216, 255, .45) 55%,
                    transparent 100%
                ),

                radial-gradient(
                    ellipse 2.6% 38% at center,
                    #ffffff 0%,
                    #dff6ff 20%,
                    rgba(130, 216, 255, .45) 55%,
                    transparent 100%
                ),

                radial-gradient(
                    circle at center,
                    #ffffff 0%,
                    rgba(225, 249, 255, .95) 5%,
                    rgba(114, 207, 255, .65) 12%,
                    transparent 30%
                );
        }

        #aurora-image {
            filter:
                brightness(1.48)
                saturate(1.28)
                blur(4px);
        }

        .aurora-ribbon {
            width: clamp(75px, 28vw, 410px);
        }

        #aurora-left {
            left: -2%;
        }

        #aurora-right {
            right: -2%;
        }

        .aurora-wave-primary {
            filter:
                blur(10px)
                brightness(1.60);
        }

        .aurora-wave-secondary {
            filter:
                blur(14px)
                brightness(1.50);
        }

        @media (prefers-reduced-motion: no-preference) {

            #aurora-image {
                animation-name: sgAurora;
            }

            @keyframes sgAurora {

                0% {
                    opacity: .50;
                }

                45% {
                    opacity: .85;
                }

                75% {
                    opacity: .61;
                }

                100% {
                    opacity: .91;
                }

            }

        }

        #river-layer.has-water-animation #river-ripples {
            opacity: .30;
        }

        @media (prefers-reduced-motion: reduce) {

            .sg-gem-glints {
                display: none !important;
            }

        }

    `;

    document.head.appendChild(sceneStyle);

    updateSceneLayout();

    /* =================================================
       BEDIENMECHANIK AKTIVIEREN
       ================================================= */

    try {

        initializePlatformMotion();

    } catch (error) {

        console.warn(
            "SoundGate: Bedienmechanik",
            error
        );

        platformMotionReady = false;

        if (soundgateContainer) {

            soundgateContainer.dataset.startState =
                "started";

            soundgateContainer.dataset.playerState =
                "expanded";

            soundgateContainer.dataset.platformState =
                "expanded";

            soundgateContainer.dataset.presentationState =
                "inactive";

            soundgateContainer.classList.add(
                "platform-motion-ready"
            );

            soundgateContainer.classList.remove(
                "is-layout-updating"
            );

            playerParts.forEach(function (part) {

                setRegionAvailable(part, true);

            });

            setRegionAvailable(
                platformNavigation,
                true
            );

            if (soundgateGrips) {

                soundgateGrips.hidden = true;

            }

        }

    }

    if (
        soundgateContainer &&
        !platformMotionReady
    ) {

        soundgateContainer.classList.add(
            "platform-motion-ready"
        );

    }

    /* =================================================
       ANIMATIONEN INITIALISIEREN
       ================================================= */

    function initializeVisualEffects() {

        if (
            document.hidden ||
            reducedMotion.matches
        ) return;

        if (!diamondReady) {

            initializeDiamond();

        }

        if (
            !waterReady &&
            riverImage &&
            riverImage.naturalWidth
        ) {

            initializeWater();

        }

        startVisualAnimations();

        scheduleCityInitialization();

    }

    if (
        !document.hidden &&
        !reducedMotion.matches
    ) {

        initializeDiamond();

    }

    requestAnimationFrame(function () {

        requestAnimationFrame(function () {

            window.setTimeout(
                initializeVisualEffects,
                250
            );

        });

    });

    if (riverImage) {

        riverImage.addEventListener("load", function () {

            if (!waterReady) {

                initializeWater();

            }

            startVisualAnimations();

        });

    }

    if (skylineImage) {

        skylineImage.addEventListener(
            "load",
            scheduleCityInitialization
        );

    }

    /* =================================================
       FORMATWECHSEL
       ================================================= */

    let resizeTimer = null;

    function handleResize() {

        updateSceneLayout();

        refreshPlatformLayout();

        clearTimeout(resizeTimer);

        visibilityCache = null;

        resizeTimer = setTimeout(function () {

            if (waterReady) {

                resizeWater();

            }

            updatePlatformGeometry(true);

            if (
                !reducedMotion.matches &&
                !document.hidden
            ) {

                startVisualAnimations();

            }

        }, 120);

    }

    window.addEventListener(
        "resize",
        handleResize
    );

    window.addEventListener(
        "orientationchange",
        handleResize
    );

    /* =================================================
       ENERGIESPAREN
       ================================================= */

    document.addEventListener(
        "visibilitychange",
        function () {

            if (document.hidden) {

                stopVisualAnimations();

                stopCityAnimations();

                if (
                    presentationGripState === "forming" ||
                    presentationGripState === "dissolving"
                ) {

                    finishPresentationGrip(
                        playerCollapsed &&
                        platformCollapsed
                    );

                }

            } else {

                initializeVisualEffects();

                startCityAnimations(true);

                if (
                    playerMoving ||
                    platformMoving ||
                    presentationMoving
                ) {

                    refreshPlatformLayout();

                }

                synchronizePresentationGrip();

            }

        }
    );

    window.addEventListener("pagehide", function () {

        stopVisualAnimations();

        stopCityAnimations();

        stopGripParticles();

        if (scrollFrame !== null) {

            cancelAnimationFrame(scrollFrame);

            scrollFrame = null;

        }

    });

    window.addEventListener("pageshow", function () {

        visibilityCache = null;

        if (
            presentationGripState === "forming" ||
            presentationGripState === "dissolving"
        ) {

            finishPresentationGrip(
                playerCollapsed &&
                platformCollapsed
            );

        }

        refreshPlatformLayout();

        synchronizePresentationGrip();

        initializeVisualEffects();

        if (cityReady) {

            startCityAnimations(true);

        }

    });

    /* =================================================
       REDUZIERTE BEWEGUNG
       ================================================= */

    function handleReducedMotion() {

        if (
            playerMoving ||
            platformMoving ||
            presentationMoving
        ) {

            refreshPlatformLayout();

        }

        if (reducedMotion.matches) {

            stopVisualAnimations();

            stopCityAnimations();

            stopGripParticles();

            if (platformMotionReady) {

                finishPresentationGrip(

                    startScreenActive ||

                    presentationActive ||

                    (
                        playerCollapsed &&
                        platformCollapsed
                    )

                );

            }

            showStaticDiamond();

            waterReady = false;

            if (riverCanvas) {

                riverCanvas.hidden = true;

            }

            if (riverLayer) {

                riverLayer.classList.remove(
                    "has-water-animation"
                );

            }

            windows.forEach(function (item) {

                item.lit = item.initiallyLit;

            });

            renderCityLights();

        } else {

            initializeVisualEffects();

            startCityAnimations(true);

            restartGripPulses();

            synchronizePresentationGrip();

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

/* =====================================================
   ENDE – R.M.B. SOUNDGATE SCRIPT.JS
   ===================================================== */
