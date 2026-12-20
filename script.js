/* =====================================================
   R.M.B. – SOUNDGATE
   SCRIPT.JS
   ===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const copyrightYear = document.getElementById("copyright-year");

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

    function getButtonKey(button) {

        if (button.dataset.platform) {
            return button.dataset.platform;
        }

        return "official-website";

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

                console.warn("SoundGate: Tastenzustand", error);

            }

        }

    }

    function restoreActiveButton() {

        deactivateAllButtons();

        const savedButton = history.state?.soundgateActiveButton;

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

            if (button.getAttribute("aria-disabled") === "true") {
                event.preventDefault();
                return;
            }

            const destination = button.href;

            if (!destination) return;

            event.preventDefault();

            clearTimeout(navigationTimer);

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

    window.addEventListener("pagehide", function () {

        clearTimeout(navigationTimer);

        navigationTimer = null;
        navigationPending = false;

    });

    window.addEventListener("pageshow", function (event) {

        if (event.persisted) {
            restoreActiveButton();
        }

    });

    /* =================================================
       OFFIZIELLE MUSIKPLAYER
       ================================================= */

    function initializePlaylistPlayer() {

        const releaseSection = document.getElementById("featured-release");
        const youtubeFrame = document.getElementById("featured-video");

        if (!releaseSection || !youtubeFrame) return;

        const videoContainer = youtubeFrame.parentElement;

        let currentMode = "youtube";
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
            youtubeParameters.set("origin", location.origin);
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
           PLAYER-STEUERUNG
           ============================================= */

        const toolbar = document.createElement("div");

        toolbar.className = "player-toolbar";
        toolbar.setAttribute("aria-label", "Playlist-Steuerung");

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

        Object.values(modeButtons).forEach(function (button) {

            button.classList.add("player-mode-button");

            button.style.minWidth = "0";
            button.style.width = "100%";

        });

        youtubeButton.style.gridColumn = "1";
        amazonButton.style.gridColumn = "2";
        spotifyButton.style.gridColumn = "3";

        youtubeButton.style.gridRow = "1";
        amazonButton.style.gridRow = "1";
        spotifyButton.style.gridRow = "1";

        /* =============================================
           YOUTUBE – SKIP-TASTEN
           ============================================= */

        const youtubeControls = document.createElement("div");

        youtubeControls.className =
            "player-secondary-controls player-youtube-controls";

        youtubeControls.setAttribute(
            "role",
            "group"
        );

        youtubeControls.setAttribute(
            "aria-label",
            "YouTube Titelsteuerung"
        );

        youtubeControls.style.gridColumn = "1";
        youtubeControls.style.gridRow = "2";
        youtubeControls.style.width = "100%";
        youtubeControls.style.minWidth = "0";
        youtubeControls.style.height = "28px";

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

        [previousButton, nextButton].forEach(function (button) {

            button.style.width = "100%";
            button.style.minWidth = "0";
            button.style.height = "28px";

        });

        youtubeControls.style.display = "grid";

        youtubeControls.style.gridTemplateColumns =
            "repeat(2, minmax(0, 1fr))";

        youtubeControls.style.gap = "5px";

        youtubeControls.append(
            previousButton,
            nextButton
        );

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

        const platformToggle =
            document.getElementById("platform-toggle");

        if (platformToggle) {
            releaseSection.appendChild(platformToggle);
        }

        /* =============================================
           SKIP-TASTEN – LICHTIMPULS
           ============================================= */

        function clearSkipLighting() {

            clearTimeout(skipLightTimer);

            skipLightTimer = null;

            previousButton.classList.remove(
                "is-active"
            );

            nextButton.classList.remove(
                "is-active"
            );

        }

        function illuminateSkipButton(button) {

            if (!button || button.disabled) return;

            clearSkipLighting();

            button.classList.add(
                "is-active"
            );

            skipLightTimer = window.setTimeout(
                function () {

                    button.classList.remove(
                        "is-active"
                    );

                    skipLightTimer = null;

                },
                500
            );

        }

        /* =============================================
           TASTENZUSTÄNDE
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
           PLAYER WECHSELN
           ============================================= */

        function hideFrame(frame, unload = false) {

            frame.hidden = true;
            frame.style.display = "none";

            if (unload) {
                frame.removeAttribute("src");
            }

        }

        function showFrame(frame, url = null) {

            if (url) {
                frame.src = url;
            }

            frame.hidden = false;
            frame.style.display = "block";

        }

        function switchPlayer(mode) {

            if (
                !playlists[mode] ||
                mode === currentMode
            ) return;

            clearTimeout(navigationTimer);

            navigationPending = false;
            navigationTimer = null;

            clearSkipLighting();

            if (currentMode === "youtube") {

                if (youtubeReady && youtubePlayer) {

                    youtubePlayer.pauseVideo();

                } else {

                    youtubeFrame.src = youtubeEmbedURL;

                }

            }

            hideFrame(youtubeFrame);
            hideFrame(spotifyFrame, true);
            hideFrame(amazonFrame, true);

            currentMode = mode;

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

                illuminateSkipButton(
                    previousButton
                );

                youtubePlayer.previousVideo();

            }

        });

        nextButton.addEventListener("click", function () {

            if (
                youtubeReady &&
                youtubePlayer &&
                currentMode === "youtube"
            ) {

                illuminateSkipButton(
                    nextButton
                );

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

                        onReady: function () {

                            youtubeReady = true;

                            if (currentMode !== "youtube") {
                                youtubePlayer.pauseVideo();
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

            window.onYouTubeIframeAPIReady = connectYouTubeAPI;

            const apiScript = document.createElement("script");

            apiScript.src = "https://www.youtube.com/iframe_api";
            apiScript.async = true;

            document.head.appendChild(apiScript);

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

    const diamondStage = document.getElementById("diamond-stage");
    const diamondRotor = document.getElementById("diamond-rotor");
    const diamondImage = document.getElementById("rmb-diamond");
    const diamondCanvas = document.getElementById("diamond-3d");

    const staticDiamond = "images/logo/rmb-diamond.webp";
    const animatedDiamond = "images/logo/rmb-diamond-animated.webp";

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
                    diamondImage.src.endsWith("/rmb-diamond-animated.webp")
                ) {

                    diamondReady = true;
                    glintLayer.hidden = false;

                }

            });

            diamondImage.addEventListener("error", function () {

                if (
                    diamondImage.src.endsWith("/rmb-diamond-animated.webp")
                ) {

                    diamondFailed = true;

                    showStaticDiamond();

                }

            });

        }

        diamondImage.setAttribute("fetchpriority", "high");

        if (
            !diamondImage.src.endsWith("/rmb-diamond-animated.webp")
        ) {

            diamondImage.src = animatedDiamond;

        }

        if (
            diamondImage.complete &&
            diamondImage.naturalWidth &&
            diamondImage.src.endsWith("/rmb-diamond-animated.webp")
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

            const elapsed = time + (i ? 2.05 : 0);

            const cycle = Math.floor(elapsed / period);

            const phase = (elapsed % period) / period;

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

            glint.style.left = (point[0] + shift) + "%";

            glint.style.top = (point[1] + shift * 0.25) + "%";

            glint.style.opacity = String(
                pulse * (i ? 0.68 : 1)
            );

            glint.style.transform =
                "translate(-50%, -50%) scale(" +
                (0.72 + pulse * 0.42) +
                ")";

        });

    }

    /* =================================================
       MAIN – WASSEROBERFLÄCHE
       ================================================= */

    const riverLayer = document.getElementById("river-layer");
    const riverImage = document.getElementById("river-image");
    const riverCanvas = document.getElementById("river-surface");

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

            waterBuffer = document.createElement("canvas");

            waterBufferContext = waterBuffer.getContext("2d", {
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

        const layerBounds = riverLayer.getBoundingClientRect();
        const imageBounds = riverImage.getBoundingClientRect();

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

        waterBuffer.width = width + waterPadding * 2;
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
            waterPadding,
            0,
            1,
            height,
            0,
            0,
            waterPadding,
            height
        );

        waterBufferContext.drawImage(
            waterBuffer,
            waterPadding + width - 1,
            0,
            1,
            height,
            waterPadding + width,
            0,
            waterPadding,
            height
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

            const depth = y / Math.max(1, height);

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

            const actualHeight = Math.min(
                bandHeight,
                height - y
            );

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

        const lineCount = Math.max(
            9,
            Math.round(height / 8)
        );

        for (let i = 0; i < lineCount; i++) {

            const baseDepth = (i + 1) / (lineCount + 1);

            const depth = Math.pow(baseDepth, 1.35);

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

            gradient.addColorStop(0, "rgba(75,149,255,0)");

            gradient.addColorStop(
                0.5,
                `rgba(148,205,255,${brightness})`
            );

            gradient.addColorStop(1, "rgba(75,149,255,0)");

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
       ANIMATIONSSCHLEIFE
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

        if (
            timestamp - lastVisualFrame >= frameInterval
        ) {

            lastVisualFrame = timestamp;

            if (diamondReady) {

                try {
                    renderDiamond(elapsed);
                } catch (error) {
                    if (glintLayer) {
                        glintLayer.hidden = true;
                    }
                    console.warn("SoundGate: Funkeln", error);
                }

            }

            if (waterReady) {

                try {
                    renderWater(elapsed);
                } catch (error) {
                    waterReady = false;
                    riverCanvas.hidden = true;
                    riverLayer.classList.remove("has-water-animation");
                    console.warn("SoundGate: Wasser", error);
                }

            }

        }

        visualFrame = requestAnimationFrame(animateVisuals);

    }

    function startVisualAnimations() {

        if (
            visualFrame !== null ||
            document.hidden ||
            reducedMotion.matches
        ) return;

        visualStartTime = 0;
        lastVisualFrame = 0;

        visualFrame = requestAnimationFrame(animateVisuals);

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

    const skylineImage = document.getElementById("skyline-image");
    const cityCanvas = document.getElementById("city-window-lights");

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

        const intensity = randomBetween(0.94, 1);

        for (let y = 0; y < original.height; y++) {

            for (let x = 0; x < original.width; x++) {

                const i = (y * original.width + x) * 4;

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

                patch.data[i] = Math.round(color[0] * texture);

                patch.data[i + 1] = Math.round(color[1] * texture);

                patch.data[i + 2] = Math.round(color[2] * texture);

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

        const sourceCanvas = document.createElement("canvas");

        sourceCanvas.width = canvasWidth;
        sourceCanvas.height = canvasHeight;

        const sourceContext = sourceCanvas.getContext("2d", {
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

                const position = n / Math.max(1, count - 1);

                const centerX =
                    startX + (endX - startX) * position;

                const centerY =
                    skylineOffsetY +
                    startY +
                    (endY - startY) * position;

                const width = Math.max(2, spacing * 0.78);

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

                const original = sourceContext.getImageData(
                    pixelX,
                    pixelY,
                    pixelWidth,
                    pixelHeight
                );

                const analysis = analyzeWindow(original);

                if (!analysis || !analysis.valid) continue;

                const item = {

                    x: pixelX,
                    y: pixelY,

                    width: pixelWidth,
                    height: pixelHeight,

                    initiallyLit: analysis.initiallyLit,
                    lit: analysis.initiallyLit,

                    changedAt: 0,

                    darkPatch: createDarkPatch(original),

                    brightPatch: createBrightPatch(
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

        const bounds = cityCanvas.getBoundingClientRect();

        const landscape = window.matchMedia(
            "(orientation: landscape) and (min-width: 768px)"
        ).matches;

        const coveringElements = document.querySelectorAll(
            ".navigation-button, " +
            ".video-container, " +
            ".social-button, " +
            "#logo-container, " +
            "#soundgate-brand, " +
            ".player-toolbar, " +
            "#platform-toggle, " +
            ".soundgate-footer"
        );

        const coveringRects = Array.from(
            coveringElements
        ).filter(function (element) {

            if (element.hidden) return false;

            const style = window.getComputedStyle(element);

            if (
                style.visibility === "hidden" ||
                style.display === "none"
            ) return false;

            const navigation =
                element.closest("#platform-navigation");

            if (
                navigation &&
                window.getComputedStyle(navigation).visibility === "hidden"
            ) return false;

            return true;

        }).map(
            element => element.getBoundingClientRect()
        ).filter(
            rect => rect.width > 0 && rect.height > 0
        );

        visibilityCache = {
            bounds,
            landscape,
            coveringRects,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight
        };

    }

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

            const patch = item.lit
                ? item.brightPatch
                : item.darkPatch;

            cityContext.putImageData(
                patch,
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

                const distance = Math.hypot(
                    item.x - other.x,
                    item.y - other.y
                );

                return distance > 32;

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

        const visibleWindows = windows.filter(
            isWindowVisible
        );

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

        const numberOfChanges = Math.min(
            requestedChanges,
            available.length
        );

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

            const visible = floor.filter(isWindowVisible);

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

        const wide = window.matchMedia(
            "(orientation: landscape) and (min-width: 768px)"
        ).matches;

        if (wide) {
            root.style.setProperty("--shoreline", "88%");
        } else {
            root.style.removeProperty("--shoreline");
        }

    }

    /* =================================================
       R.M.B. – EIN- UND AUSFAHRMECHANISMUS
       ================================================= */

    const soundgateContainer =
        document.getElementById("soundgate");

    const platformNavigation =
        document.getElementById("platform-navigation");

    const platformToggle =
        document.getElementById("platform-toggle");

    const featuredRelease =
        document.getElementById("featured-release");

    const platformVideoContainer =
        featuredRelease
            ? featuredRelease.querySelector(".video-container")
            : null;

    const elevatorParts = Array.from(
        document.querySelectorAll("[data-elevator-part]")
    );

    const landscapeFormat = window.matchMedia(
        "(orientation: landscape) and (min-width: 768px)"
    );

    const platformMotionDuration = 2000;

    let platformCollapsed = false;
    let platformMoving = false;
    let platformMotionReady = false;

    let platformMotionTimer = null;
    let platformLayoutFrame = null;
    let platformLayoutReleaseFrame = null;
    let platformResizeObserver = null;

    let lastPlatformGeometry = "";

    /* =================================================
       POSITION UND FAHRSTRECKE BERECHNEN
       ================================================= */

    function updatePlatformGeometry(force = false) {

        if (
            !platformMotionReady ||
            !soundgateContainer ||
            !platformNavigation ||
            !platformToggle ||
            !featuredRelease ||
            !platformVideoContainer
        ) return;

        const wide = landscapeFormat.matches;

        /*
         * Die Offset-Werte berücksichtigen die tatsächliche
         * Layoutposition ohne laufende CSS-Transformation.
         * Der Videoplayer selbst wird nicht skaliert.
         */

        const videoHeight =
            platformVideoContainer.offsetHeight;

        const gripCenter =
            platformVideoContainer.offsetTop +
            videoHeight / 2;

        const navigationLeft =
            platformNavigation.offsetLeft;

        const videoRight =
            featuredRelease.offsetLeft +
            featuredRelease.offsetWidth;

        const clipOffset = Math.max(
            0,
            navigationLeft - videoRight
        );

        const navigationBottom =
            platformNavigation.offsetTop +
            platformNavigation.offsetHeight;

        const elevatorBottom =
            featuredRelease.offsetTop +
            featuredRelease.offsetHeight;

        const elevatorDistance = Math.max(
            0,
            navigationBottom - elevatorBottom
        );

        const geometry = [
            wide,
            videoHeight,
            gripCenter,
            clipOffset,
            elevatorDistance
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
            "--platform-grip-center",
            gripCenter + "px"
        );

        soundgateContainer.style.setProperty(
            "--platform-clip-offset",
            clipOffset + "px"
        );

        soundgateContainer.style.setProperty(
            "--platform-elevator-distance",
            wide ? "0px" : elevatorDistance + "px"
        );

        visibilityCache = null;

    }

    /* =================================================
       BEDIENZUSTAND DES GRIFFS
       ================================================= */

    function updatePlatformToggleState() {

        if (!platformToggle || !soundgateContainer) return;

        soundgateContainer.dataset.platformState =
            platformCollapsed
                ? "collapsed"
                : "expanded";

        platformToggle.setAttribute(
            "aria-expanded",
            String(!platformCollapsed)
        );

        const label = platformCollapsed
            ? "Musikplattformen ausfahren"
            : "Musikplattformen einfahren";

        platformToggle.setAttribute(
            "aria-label",
            label
        );

        platformToggle.title = label;

    }

    /* =================================================
       NAVIGATION WÄHREND DER FAHRT SPERREN
       ================================================= */

    function setPlatformNavigationAvailable(available) {

        if (!platformNavigation) return;

        if (available) {

            platformNavigation.removeAttribute("inert");

            platformNavigation.removeAttribute(
                "aria-hidden"
            );

        } else {

            platformNavigation.setAttribute(
                "inert",
                ""
            );

            platformNavigation.setAttribute(
                "aria-hidden",
                "true"
            );

        }

    }

    /* =================================================
       FAHRBEWEGUNG ABSCHLIESSEN
       ================================================= */

    function finishPlatformMotion() {

        clearTimeout(platformMotionTimer);

        platformMotionTimer = null;
        platformMoving = false;

        if (soundgateContainer) {

            soundgateContainer.classList.remove(
                "is-platform-moving"
            );

        }

        if (platformToggle) {

            platformToggle.removeAttribute(
                "aria-busy"
            );

        }

        setPlatformNavigationAvailable(
            !platformCollapsed
        );

        visibilityCache = null;

        if (cityReady && cityCanvas) {
            updateVisibilityCache();
        }

    }

    /* =================================================
       PLATTFORM-LEISTE EIN- UND AUSFAHREN
       ================================================= */

    function togglePlatformNavigation() {

        if (
            !platformMotionReady ||
            platformMoving ||
            !soundgateContainer ||
            !platformNavigation ||
            !platformToggle
        ) return;

        updatePlatformGeometry();

        platformMoving = true;

        soundgateContainer.classList.add(
            "is-platform-moving"
        );

        platformToggle.setAttribute(
            "aria-busy",
            "true"
        );

        /*
         * Die Plattformlinks sind während der Bewegung
         * nicht anklickbar.
         * Die eingebetteten Player bleiben vollständig
         * unverändert im DOM.
         */

        if (
            platformNavigation.contains(
                document.activeElement
            )
        ) {

            platformToggle.focus({
                preventScroll: true
            });

        }

        setPlatformNavigationAvailable(false);

        platformCollapsed = !platformCollapsed;

        updatePlatformToggleState();

        visibilityCache = null;

        /*
         * Die zweisekündige Animation wird über CSS
         * ausgeführt. Der Griff behält seinen Leuchtring.
         * Nur die Untergrundbeleuchtung wechselt.
         */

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
       BILDSCHIRMFORMAT UND GRÖSSENWECHSEL
       ================================================= */

    function refreshPlatformLayout() {

        if (!platformMotionReady) return;

        if (platformLayoutFrame !== null) {
            cancelAnimationFrame(platformLayoutFrame);
        }

        platformLayoutFrame = requestAnimationFrame(
            function () {

                platformLayoutFrame = null;

                soundgateContainer.classList.add(
                    "is-layout-updating"
                );

                if (platformMoving) {

                    finishPlatformMotion();

                }

                updatePlatformGeometry(true);

                updatePlatformToggleState();

                /*
                 * Beim Drehen des Geräts wird nur die
                 * Geometrie angepasst. Kein Neuladen
                 * von YouTube, Amazon oder Spotify.
                 */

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

                        visibilityCache = null;

                    });

            }
        );

    }

    /* =================================================
       EIN- UND AUSFAHRGRIFF INITIALISIEREN
       ================================================= */

    function initializePlatformMotion() {

        if (
            platformMotionReady ||
            !soundgateContainer ||
            !platformNavigation ||
            !platformToggle ||
            !featuredRelease ||
            !platformVideoContainer
        ) return;

        platformCollapsed = false;
        platformMoving = false;

        soundgateContainer.dataset.platformState =
            "expanded";

        soundgateContainer.classList.add(
            "is-layout-updating"
        );

        /*
         * Der Griff bleibt Bestandteil der Player-Einheit.
         * Im Hochformat befindet er sich unter der Toolbar,
         * im Querformat seitlich am Videofenster.
         */

        featuredRelease.appendChild(platformToggle);

        platformToggle.hidden = false;

        platformMotionReady = true;

        soundgateContainer.classList.add(
            "platform-motion-ready"
        );

        updatePlatformGeometry(true);

        updatePlatformToggleState();

        setPlatformNavigationAvailable(true);

        platformToggle.addEventListener(
            "click",
            togglePlatformNavigation
        );

        if (typeof ResizeObserver === "function") {

            platformResizeObserver = new ResizeObserver(
                function () {

                    updatePlatformGeometry();

                }
            );

            platformResizeObserver.observe(
                featuredRelease
            );

            platformResizeObserver.observe(
                platformNavigation
            );

            elevatorParts.forEach(function (part) {

                if (part !== featuredRelease) {

                    platformResizeObserver.observe(part);

                }

            });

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

                refreshPlatformLayout();

            });

        }

        refreshPlatformLayout();

    }

    /* =================================================
       R.M.B. – VISUELLE EFFEKTE
       ================================================= */

    const sceneStyle = document.createElement("style");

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

    initializePlatformMotion();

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

            updatePlatformGeometry();

            if (
                !reducedMotion.matches &&
                !document.hidden
            ) {
                startVisualAnimations();
            }

        }, 120);

    }

    window.addEventListener("resize", handleResize);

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

            } else {

                initializeVisualEffects();
                startCityAnimations(true);

                if (platformMoving) {
                    refreshPlatformLayout();
                }

            }

        }
    );

    window.addEventListener("pagehide", function () {

        stopVisualAnimations();
        stopCityAnimations();

    });

    window.addEventListener("pageshow", function () {

        visibilityCache = null;

        refreshPlatformLayout();

        initializeVisualEffects();

        if (cityReady) {
            startCityAnimations(true);
        }

    });

    /* =================================================
       REDUZIERTE BEWEGUNG
       ================================================= */

    function handleReducedMotion() {

        if (platformMoving) {

            refreshPlatformLayout();

        }

        if (reducedMotion.matches) {

            stopVisualAnimations();
            stopCityAnimations();

            showStaticDiamond();

            waterReady = false;

            if (riverCanvas) {
                riverCanvas.hidden = true;
            }

            if (riverLayer) {
                riverLayer.classList.remove("has-water-animation");
            }

            windows.forEach(function (item) {
                item.lit = item.initiallyLit;
            });

            renderCityLights();

        } else {

            initializeVisualEffects();

            startCityAnimations(true);

        }

    }

    if (reducedMotion.addEventListener) {

        reducedMotion.addEventListener(
            "change",
            handleReducedMotion
        );

    } else if (reducedMotion.addListener) {

        reducedMotion.addListener(handleReducedMotion);

    }

});

/* =====================================================
   ENDE – R.M.B. SOUNDGATE SCRIPT.JS
   ===================================================== */
