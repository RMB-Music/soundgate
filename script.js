/* =====================================================
   R.M.B. – SOUNDGATE
   JAVASCRIPT
   ===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    /* =================================================
       ALLGEMEINE EINSTELLUNGEN
       ================================================= */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const copyrightYear =
        document.getElementById("copyright-year");

    if (copyrightYear) {
        copyrightYear.textContent =
            new Date().getFullYear();
    }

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
       R.M.B. – PLAYLISTS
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

        if (button.classList.contains(
            "player-playlist-link"
        )) {
            return "playlist";
        }

        return "official-website";

    }

    function deactivateAllButtons() {

        lightButtons.forEach(function (button) {

            button.classList.remove("is-active");

        });

    }

    function activateButton(button, remember = true) {

        if (!button) {
            return;
        }

        deactivateAllButtons();

        button.classList.add("is-active");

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
       VERLINKUNG MIT TASTENVERZÖGERUNG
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
           PLAYER-BELEUCHTUNG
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
                String(currentMode === "youtube")
            );

            spotifyButton.setAttribute(
                "aria-pressed",
                String(currentMode === "spotify")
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
       DREIDIMENSIONALER R.M.B. DIAMANT
       ================================================= */

    const diamondStage =
        document.getElementById("diamond-stage");

    const diamondCanvas =
        document.getElementById("diamond-3d");

    const diamondSparkle =
        document.getElementById("diamond-sparkle");

    const diamondSettings = {

        rotationDuration: 18,

        tilt: 0.12,

        segments: 16,

        sparkleIntensity: 1.0,

        sparkleDuration: 3.2

    };

    let diamondContext = null;

    let diamondReady = false;

    const diamondVertices = [];

    const diamondFaces = [];


    /* =================================================
       VEKTORBERECHNUNGEN
       ================================================= */

    function subtract(a, b) {

        return {

            x: a.x - b.x,

            y: a.y - b.y,

            z: a.z - b.z

        };

    }

    function cross(a, b) {

        return {

            x: a.y * b.z - a.z * b.y,

            y: a.z * b.x - a.x * b.z,

            z: a.x * b.y - a.y * b.x

        };

    }

    function normalize(v) {

        const length =
            Math.hypot(v.x, v.y, v.z) || 1;

        return {

            x: v.x / length,

            y: v.y / length,

            z: v.z / length

        };

    }

    function dot(a, b) {

        return (

            a.x * b.x +

            a.y * b.y +

            a.z * b.z

        );

    }


    /* =================================================
       DIAMANT – GEOMETRIE DER FACETTEN
       ================================================= */

    function createDiamondGeometry() {

        diamondVertices.length = 0;

        diamondFaces.length = 0;

        const segments = diamondSettings.segments;

        function createRing(radius, height, offset = 0) {

            const ring = [];

            for (let i = 0; i < segments; i++) {

                const angle =

                    i / segments *

                    Math.PI * 2 +

                    offset;

                ring.push(diamondVertices.length);

                diamondVertices.push({

                    x: Math.cos(angle) * radius,

                    y: height,

                    z: Math.sin(angle) * radius

                });

            }

            return ring;

        }

        function addFace(indices, section) {

            let faceIndices = indices.slice();

            const a = diamondVertices[faceIndices[0]];

            const b = diamondVertices[faceIndices[1]];

            const c = diamondVertices[faceIndices[2]];

            let normal = normalize(

                cross(

                    subtract(b, a),

                    subtract(c, a)

                )

            );

            const center = faceIndices.reduce(

                function (result, index) {

                    const v = diamondVertices[index];

                    result.x += v.x;

                    result.y += v.y;

                    result.z += v.z;

                    return result;

                },

                { x: 0, y: 0, z: 0 }

            );

            center.x /= faceIndices.length;

            center.y /= faceIndices.length;

            center.z /= faceIndices.length;

            if (dot(normal, center) < 0) {

                faceIndices.reverse();

                normal = {

                    x: -normal.x,

                    y: -normal.y,

                    z: -normal.z

                };

            }

            diamondFaces.push({

                indices: faceIndices,

                section,

                seed: diamondFaces.length * 1.713

            });

        }


        /* Oberseite des Diamanten */

        const table = createRing(

            0.53,

            0.40,

            Math.PI / segments

        );


        /* Obere Facetten */

        const crown = createRing(

            0.80,

            0.19

        );


        /* Breiteste Kante */

        const girdle = createRing(

            1.0,

            0.0,

            Math.PI / segments

        );


        /* Untere Facetten */

        const pavilion = createRing(

            0.71,

            -0.29

        );


        /* Diamantspitze */

        const tip = diamondVertices.length;

        diamondVertices.push({

            x: 0,

            y: -0.93,

            z: 0

        });

        addFace(table, "table");

        for (let i = 0; i < segments; i++) {

            const next = (i + 1) % segments;

            addFace(

                [table[i], table[next], crown[next]],

                "crown"

            );

            addFace(

                [table[i], crown[next], crown[i]],

                "crown"

            );

            addFace(

                [crown[i], crown[next], girdle[next]],

                "crown"

            );

            addFace(

                [crown[i], girdle[next], girdle[i]],

                "girdle"

            );

            addFace(

                [girdle[i], girdle[next], pavilion[next]],

                "pavilion"

            );

            addFace(

                [girdle[i], pavilion[next], pavilion[i]],

                "pavilion"

            );

            addFace(

                [pavilion[i], pavilion[next], tip],

                "pavilion"

            );

        }

    }


    /* =================================================
       DIAMANT – ROTATION UM DIE SENKRECHTE ACHSE
       ================================================= */

    function rotateVertex(vertex, angle) {

        const cos = Math.cos(angle);

        const sin = Math.sin(angle);

        const x =

            vertex.x * cos +

            vertex.z * sin;

        const z =

            -vertex.x * sin +

            vertex.z * cos;

        const tilt = diamondSettings.tilt;

        return {

            x,

            y:

                vertex.y * Math.cos(tilt) -

                z * Math.sin(tilt),

            z:

                vertex.y * Math.sin(tilt) +

                z * Math.cos(tilt)

        };

    }


    /* =================================================
       DIAMANT – PERSPEKTIVISCHE PROJEKTION
       ================================================= */

    function projectVertex(vertex, width, height) {

        const distance = 6.5;

        const perspective =

            distance /

            (distance - vertex.z);

        const scale = Math.min(

            width / 2.55,

            height / 1.68

        );

        return {

            x:

                width / 2 +

                vertex.x * scale * perspective,

            y:

                height * 0.39 -

                vertex.y * scale * perspective,

            z: vertex.z

        };

    }


    /* =================================================
       DIAMANT – FACETTENFARBEN
       ================================================= */

    function getFacetColor(normal, face, time) {

        const primaryLight = normalize({

            x: Math.sin(time * 0.42) * 0.45,

            y: 0.78,

            z: 0.95

        });

        const secondaryLight = normalize({

            x: -0.9,

            y: 0.2,

            z: 0.6

        });

        const illumination = Math.max(

            0,

            dot(normal, primaryLight)

        );

        const secondary = Math.max(

            0,

            dot(normal, secondaryLight)

        );

        const reflection = Math.pow(

            Math.max(

                0,

                dot(

                    normal,

                    normalize({

                        x: primaryLight.x * 0.6,

                        y: primaryLight.y * 0.6,

                        z: 1.15

                    })

                )

            ),

            11

        );

        const variation =

            0.5 +

            Math.sin(

                face.seed +

                time * 0.24

            ) * 0.5;

        const purple =

            face.section === "pavilion"

                ? 48 * variation

                : 12 * variation;

        const red = clamp(

            12 +

            illumination * 105 +

            reflection * 165 +

            purple,

            0,

            255

        );

        const green = clamp(

            25 +

            illumination * 155 +

            reflection * 130 +

            secondary * 28,

            0,

            255

        );

        const blue = clamp(

            65 +

            illumination * 170 +

            reflection * 105 +

            secondary * 20,

            0,

            255

        );

        return {

            r: Math.round(red),

            g: Math.round(green),

            b: Math.round(blue),

            reflection

        };

    }


    /* =================================================
       DIAMANT – INTENSIVES FUNKELN
       ================================================= */

    function drawDiamondSparkle(ctx, point, intensity, size) {

        if (intensity <= 0.01) {
            return;
        }

        const strength = clamp(

            intensity *

            diamondSettings.sparkleIntensity,

            0,

            1

        );

        ctx.save();

        ctx.globalCompositeOperation = "screen";

        const glow = ctx.createRadialGradient(

            point.x,

            point.y,

            0,

            point.x,

            point.y,

            size

        );

        glow.addColorStop(

            0,

            `rgba(255,255,255,${strength})`

        );

        glow.addColorStop(

            0.16,

            `rgba(198,239,255,${strength * 0.95})`

        );

        glow.addColorStop(

            0.42,

            `rgba(66,180,255,${strength * 0.55})`

        );

        glow.addColorStop(

            1,

            "rgba(45,115,255,0)"

        );

        ctx.fillStyle = glow;

        ctx.fillRect(

            point.x - size,

            point.y - size,

            size * 2,

            size * 2

        );


        /* Horizontale Lichtbrechung */

        const horizontalRay = ctx.createLinearGradient(

            point.x - size * 1.6,

            point.y,

            point.x + size * 1.6,

            point.y

        );

        horizontalRay.addColorStop(0, "transparent");

        horizontalRay.addColorStop(

            0.5,

            `rgba(240,253,255,${strength})`

        );

        horizontalRay.addColorStop(1, "transparent");

        ctx.strokeStyle = horizontalRay;

        ctx.lineWidth = Math.max(0.7, size * 0.045);

        ctx.beginPath();

        ctx.moveTo(

            point.x - size * 1.6,

            point.y

        );

        ctx.lineTo(

            point.x + size * 1.6,

            point.y

        );

        ctx.stroke();


        /* Vertikale Lichtbrechung */

        const verticalRay = ctx.createLinearGradient(

            point.x,

            point.y - size,

            point.x,

            point.y + size

        );

        verticalRay.addColorStop(0, "transparent");

        verticalRay.addColorStop(

            0.5,

            `rgba(255,255,255,${strength})`

        );

        verticalRay.addColorStop(1, "transparent");

        ctx.strokeStyle = verticalRay;

        ctx.beginPath();

        ctx.moveTo(point.x, point.y - size);

        ctx.lineTo(point.x, point.y + size);

        ctx.stroke();

        ctx.restore();

    }


    /* =================================================
       DIAMANT – BILD BERECHNEN
       ================================================= */

    function renderDiamond(time) {

        if (!diamondReady || !diamondContext) {
            return;
        }

        const ctx = diamondContext;

        const width = diamondCanvas.width;

        const height = diamondCanvas.height;

        ctx.clearRect(
            0,
            0,
            width,
            height
        );

        const angle =

            time /

            diamondSettings.rotationDuration *

            Math.PI * 2;

        const rotated = diamondVertices.map(

            vertex => rotateVertex(vertex, angle)

        );

        const projected = rotated.map(

            vertex => projectVertex(

                vertex,

                width,

                height

            )

        );

        const visibleFaces = [];

        diamondFaces.forEach(function (face) {

            const vertices = face.indices.map(

                index => rotated[index]

            );

            const normal = normalize(

                cross(

                    subtract(vertices[1], vertices[0]),

                    subtract(vertices[2], vertices[0])

                )

            );

            if (normal.z < -0.025) {
                return;
            }

            const depth = vertices.reduce(

                (sum, vertex) => sum + vertex.z,

                0

            ) / vertices.length;

            visibleFaces.push({

                face,

                normal,

                depth

            });

        });

        visibleFaces.sort(

            (a, b) => a.depth - b.depth

        );

        visibleFaces.forEach(function (entry) {

            const points = entry.face.indices.map(

                index => projected[index]

            );

            const color = getFacetColor(

                entry.normal,

                entry.face,

                time

            );

            const gradient = ctx.createLinearGradient(

                points[0].x,

                points[0].y,

                points[2].x,

                points[2].y

            );

            gradient.addColorStop(

                0,

                `rgb(${color.r},${color.g},${color.b})`

            );

            gradient.addColorStop(

                0.55,

                `rgb(${
                    Math.round(color.r * 0.52)
                },${
                    Math.round(color.g * 0.56)
                },${
                    Math.round(color.b * 0.68)
                })`

            );

            gradient.addColorStop(

                1,

                `rgb(${
                    clamp(color.r + 48, 0, 255)
                },${
                    clamp(color.g + 55, 0, 255)
                },${
                    clamp(color.b + 50, 0, 255)
                })`

            );

            ctx.beginPath();

            ctx.moveTo(

                points[0].x,

                points[0].y

            );

            for (let i = 1; i < points.length; i++) {

                ctx.lineTo(

                    points[i].x,

                    points[i].y

                );

            }

            ctx.closePath();

            ctx.fillStyle = gradient;

            ctx.fill();

            ctx.strokeStyle =

                `rgba(191,228,255,${
                    0.30 + color.reflection * 0.50
                })`;

            ctx.lineWidth = Math.max(

                0.6,

                height * 0.005

            );

            ctx.stroke();

        });


        /* =============================================
           WANDERNDE FACETTENREFLEXE
           ============================================= */

        const sparkleTime =

            time / diamondSettings.sparkleDuration;

        const sparkleIndex = Math.floor(sparkleTime);

        const phase = sparkleTime - sparkleIndex;

        const frontPoints = projected

            .filter(

                (point, index) =>

                    index < diamondSettings.segments * 3 &&

                    point.z > 0.05

            )

            .sort(

                (a, b) => a.x - b.x

            );

        if (frontPoints.length) {

            const indexA =

                (sparkleIndex * 3) %

                frontPoints.length;

            const indexB =

                (indexA + 4) %

                frontPoints.length;

            const intensityA = Math.pow(

                Math.sin(Math.PI * phase),

                1.15

            );

            const intensityB = Math.pow(

                Math.sin(

                    Math.PI *

                    ((phase + 0.52) % 1)

                ),

                1.4

            ) * 0.78;

            const sparkleSize =

                Math.min(width, height) * 0.17;

            drawDiamondSparkle(

                ctx,

                frontPoints[indexA],

                intensityA,

                sparkleSize

            );

            drawDiamondSparkle(

                ctx,

                frontPoints[indexB],

                intensityB,

                sparkleSize * 0.8

            );

        }

    }


    /* =================================================
       DIAMANT – CANVAS INITIALISIEREN
       ================================================= */

    function initializeDiamond() {

        if (
            !diamondStage ||
            !diamondCanvas ||
            reducedMotion.matches
        ) {
            return;
        }

        try {

            diamondContext =
                diamondCanvas.getContext("2d", {

                    alpha: true

                });

            if (!diamondContext) {
                return;
            }

            createDiamondGeometry();

            diamondCanvas.hidden = false;

            diamondStage.classList.add("has-3d");

            if (diamondSparkle) {

                diamondSparkle.classList.add(
                    "is-dynamic"
                );

            }

            resizeDiamond();

            diamondReady = true;

        } catch (error) {

            diamondReady = false;

            diamondCanvas.hidden = true;

            diamondStage.classList.remove("has-3d");

            if (diamondSparkle) {

                diamondSparkle.classList.remove(
                    "is-dynamic"
                );

            }

            console.warn(
                "SoundGate: Diamant-Ersatzdarstellung aktiv.",
                error
            );

        }

    }

    function resizeDiamond() {

        if (!diamondCanvas || diamondCanvas.hidden) {
            return;
        }

        const bounds =
            diamondCanvas.getBoundingClientRect();

        const pixelRatio = Math.min(

            window.devicePixelRatio || 1,

            2

        );

        diamondCanvas.width = Math.max(

            1,

            Math.round(bounds.width * pixelRatio)

        );

        diamondCanvas.height = Math.max(

            1,

            Math.round(bounds.height * pixelRatio)

        );

    }


    /* =================================================
       MAIN – DYNAMISCHE WASSEROBERFLÄCHE
       ================================================= */

    const riverLayer =
        document.getElementById("river-layer");

    const riverImage =
        document.getElementById("river-image");

    const riverCanvas =
        document.getElementById("river-surface");

    const waterSettings = {

        waveAmplitude: 3.8,

        waveSpeed: 1.7,

        waveFrequency: 0.17,

        secondaryAmplitude: 1.6,

        flowSpeed: 0.85,

        maximumWidth: 1200,

        maximumHeight: 420,

        reflectionStrength: 0.27

    };

    let riverContext = null;

    let waterReady = false;

    let waterBuffer = null;

    let waterBufferContext = null;

    const waterPadding = 12;


    /* =================================================
       WASSER – ORIGINALGRAFIK VORBEREITEN
       ================================================= */

    function initializeWater() {

        if (
            !riverLayer ||
            !riverImage ||
            !riverCanvas ||
            !riverImage.naturalWidth ||
            reducedMotion.matches
        ) {
            return;
        }

        try {

            riverContext =
                riverCanvas.getContext("2d", {

                    alpha: true

                });

            if (!riverContext) {
                return;
            }

            waterBuffer =
                document.createElement("canvas");

            waterBufferContext =
                waterBuffer.getContext("2d", {

                    alpha: true

                });

            if (!waterBufferContext) {
                return;
            }

            riverCanvas.hidden = false;

            resizeWater();

            riverLayer.classList.add(
                "has-water-animation"
            );

            waterReady = true;

        } catch (error) {

            waterReady = false;

            riverCanvas.hidden = true;

            riverLayer.classList.remove(
                "has-water-animation"
            );

            console.warn(
                "SoundGate: Wasseranimation nicht verfügbar.",
                error
            );

        }

    }


    /* =================================================
       WASSER – BILDSCHIRMFORMAT UND BILDMASS
       ================================================= */

    function resizeWater() {

        if (
            !waterBuffer ||
            !waterBufferContext ||
            !riverImage.naturalWidth
        ) {
            return;
        }

        const layerBounds =
            riverLayer.getBoundingClientRect();

        const imageBounds =
            riverImage.getBoundingClientRect();

        if (
            layerBounds.width <= 0 ||
            layerBounds.height <= 0
        ) {
            return;
        }

        const ratio = Math.min(

            window.devicePixelRatio || 1,

            1.5,

            waterSettings.maximumWidth /
                layerBounds.width,

            waterSettings.maximumHeight /
                layerBounds.height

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

            ratio +

            waterPadding;

        const imageY =

            (imageBounds.top - layerBounds.top) *

            ratio;

        waterBufferContext.drawImage(

            riverImage,

            imageX,

            imageY,

            imageBounds.width * ratio,

            imageBounds.height * ratio

        );


        /* Bildränder gegen transparente Spalten absichern */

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


    /* =================================================
       MAIN – FEINE STRÖMUNGSWELLEN
       ================================================= */

    function renderWater(time) {

        if (
            !waterReady ||
            !riverContext ||
            !waterBuffer
        ) {
            return;
        }

        const ctx = riverContext;

        const width = riverCanvas.width;

        const height = riverCanvas.height;

        ctx.clearRect(0, 0, width, height);

        const bandHeight =

            Math.max(1, Math.round(height / 160));

        for (

            let y = 0;

            y < height;

            y += bandHeight

        ) {

            const depth =

                y / Math.max(1, height);

            const amplitude =

                waterSettings.waveAmplitude *

                (0.25 + depth * 0.75);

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

                Math.sin(

                    y * 0.21 -

                    time * 1.45

                ) * depth * 1.4,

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


        /* =============================================
           FEINE WELLENLICHTREFLEXE
           ============================================= */

        ctx.save();

        ctx.globalCompositeOperation = "screen";

        const lineCount = Math.max(

            5,

            Math.round(height / 8)

        );

        for (let i = 0; i < lineCount; i++) {

            const baseDepth =

                (i + 1) /

                (lineCount + 1);

            const depth = Math.pow(baseDepth, 1.35);

            const y =

                depth * height +

                Math.sin(time * 0.7 + i * 0.8) *

                (0.5 + depth * 1.7);

            const brightness =

                (

                    0.5 +

                    Math.sin(

                        time * 1.15 +

                        i * 1.73

                    ) * 0.5

                ) *

                waterSettings.reflectionStrength *

                (0.3 + depth * 0.7);

            const sectionWidth =

                width *

                (0.10 + depth * 0.18);

            const x =

                (

                    (i * 0.271 +

                    time * 0.018) % 1

                ) * width;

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

            ctx.lineWidth =

                0.55 + depth * 0.65;

            ctx.beginPath();

            ctx.moveTo(

                x - sectionWidth / 2,

                y

            );

            ctx.quadraticCurveTo(

                x,

                y +

                Math.sin(time + i) *

                depth * 1.4,

                x + sectionWidth / 2,

                y

            );

            ctx.stroke();

        }

        ctx.restore();

    }


    /* =================================================
       GEMEINSAME ANIMATIONSSCHLEIFE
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
        ) {
            return;
        }

        if (!visualStartTime) {

            visualStartTime = timestamp;

        }

        const elapsed =

            elapsedVisualTime +

            (timestamp - visualStartTime) / 1000;

        if (
            timestamp - lastVisualFrame >=
            frameInterval
        ) {

            lastVisualFrame = timestamp;

            if (diamondReady) {

                renderDiamond(elapsed);

            }

            if (waterReady) {

                renderWater(elapsed);

            }

        }

        visualFrame = requestAnimationFrame(

            animateVisuals

        );

    }

    function startVisualAnimations() {

        if (
            visualFrame !== null ||
            document.hidden ||
            reducedMotion.matches
        ) {
            return;
        }

        visualStartTime = 0;

        lastVisualFrame = 0;

        visualFrame = requestAnimationFrame(

            animateVisuals

        );

    }

    function stopVisualAnimations() {

        if (visualFrame !== null) {

            cancelAnimationFrame(visualFrame);

            visualFrame = null;

        }

        if (visualStartTime) {

            elapsedVisualTime +=

                (performance.now() - visualStartTime) /

                1000;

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


    /* =================================================
       NATÜRLICHE LICHTFARBEN
       ================================================= */

    const lightColors = {

        warm: [255, 229, 179],

        neutral: [235, 244, 255],

        cool: [185, 225, 255]

    };


    /* =================================================
       BÜROFENSTER UND ETAGEN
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


        // Mittleres Bürogebäude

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


        // Commerzbank Tower – Westseite

        [547, 211, 575, 204, 6, 5, "neutral"],
        [547, 230, 575, 221, 6, 5, "warm"],
        [547, 248, 575, 239, 6, 5, "neutral"],
        [547, 274, 575, 265, 6, 5, "warm"],
        [547, 286, 575, 277, 6, 5, "warm"],
        [547, 326, 575, 319, 6, 5, "cool"],
        [547, 340, 575, 333, 6, 5, "neutral"],
        [547, 359, 575, 351, 6, 5, "warm"],


        // Commerzbank Tower – Ostseite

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


        // Weitere östliche Gebäude

        [755, 350, 783, 355, 5, 4, "neutral"],
        [755, 379, 783, 384, 5, 4, "warm"],
        [755, 411, 783, 416, 5, 4, "cool"],
        [820, 386, 877, 374, 10, 4, "warm"],
        [820, 411, 877, 399, 10, 4, "neutral"],
        [821, 432, 875, 420, 10, 4, "warm"],
        [818, 450, 866, 450, 9, 4, "warm"]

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

                brightPixels /

                visiblePixels > 0.15

        };

    }


    /* =================================================
       BÜROFENSTER – LICHT AUS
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
       BÜROFENSTER – LICHT AN
       ================================================= */

    function createBrightPatch(original, color) {

        const patch = new ImageData(

            original.width,

            original.height

        );

        const intensity =
            randomBetween(0.94, 1);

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

        if (!sourceContext) {
            return;
        }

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

                if (
                    !analysis ||
                    !analysis.valid
                ) {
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

        sourceCanvas.width = 1;

        sourceCanvas.height = 1;

    }


    /* =================================================
       SICHTBARKEITSBERECHNUNG
       ================================================= */

    function updateVisibilityCache() {

        const bounds =
            cityCanvas.getBoundingClientRect();

        const landscape = window.matchMedia(

            "(orientation: landscape) and (min-width: 768px)"

        ).matches;

        const coveringElements =
            document.querySelectorAll(

                ".navigation-button, " +

                ".video-container, " +

                ".social-button, " +

                "#logo-container, " +

                "#soundgate-brand, " +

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
       FENSTERBELEUCHTUNG DARSTELLEN
       ================================================= */

    function renderCityLights() {

        if (!cityContext) {
            return;
        }

        cityContext.clearRect(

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

            cityContext.putImageData(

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

            renderCityLights();

        }

    }


    /* =================================================
       GANZE BÜROETAGEN WECHSELN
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


    /* =================================================
       ZEITSTEUERUNG DER BÜROFENSTER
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
       ZEITSTEUERUNG DER BÜROETAGEN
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
       STADTANIMATION STARTEN UND PAUSIEREN
       ================================================= */

    function startCityAnimations(firstRun = false) {

        if (
            !cityReady ||
            document.hidden ||
            reducedMotion.matches
        ) {
            return;
        }

        scheduleSingleWindow(firstRun);

        scheduleFloor(firstRun);

    }

    function stopCityAnimations() {

        clearTimeout(singleWindowTimer);

        clearTimeout(floorTimer);

        singleWindowTimer = null;

        floorTimer = null;

    }


    /* =================================================
       STADTBELEUCHTUNG INITIALISIEREN
       ================================================= */

    function initializeCity() {

        cityScheduled = false;

        if (

            cityReady ||

            !skylineImage ||

            !cityCanvas ||

            !skylineImage.naturalWidth ||

            document.hidden ||

            reducedMotion.matches

        ) {

            return;

        }

        try {

            cityCanvas.width = canvasWidth;

            cityCanvas.height = canvasHeight;

            cityContext =
                cityCanvas.getContext("2d", {

                    alpha: true

                });

            if (!cityContext) {
                return;
            }

            prepareWindows();

            cityReady = true;

            visibilityCache = null;

            renderCityLights();

            startCityAnimations(true);

        } catch (error) {

            console.warn(

                "SoundGate: Fensterbeleuchtung konnte " +

                "nicht initialisiert werden.",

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

        ) {

            return;

        }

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
       ANIMATIONEN NACH DEM SEITENAUFBAU STARTEN
       ================================================= */

    function initializeVisualEffects() {

        if (
            document.hidden ||
            reducedMotion.matches
        ) {
            return;
        }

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

    requestAnimationFrame(function () {

        requestAnimationFrame(function () {

            window.setTimeout(

                initializeVisualEffects,

                250

            );

        });

    });


    /* =================================================
       WASSERGRAFIK VOLLSTÄNDIG GELADEN
       ================================================= */

    if (riverImage) {

        riverImage.addEventListener(

            "load",

            function () {

                if (!waterReady) {

                    initializeWater();

                }

                startVisualAnimations();

            }

        );

    }

    if (skylineImage) {

        skylineImage.addEventListener(

            "load",

            scheduleCityInitialization

        );

    }


    /* =================================================
       FORMATWECHSEL UND BILDSCHIRMGRÖSSE
       ================================================= */

    let resizeTimer = null;

    function handleResize() {

        clearTimeout(resizeTimer);

        visibilityCache = null;

        resizeTimer = setTimeout(

            function () {

                if (diamondReady) {

                    resizeDiamond();

                }

                if (waterReady) {

                    resizeWater();

                }

                if (

                    !reducedMotion.matches &&

                    !document.hidden

                ) {

                    startVisualAnimations();

                }

            },

            120

        );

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
       ENERGIESPAREN BEI INAKTIVEM BROWSER-TAB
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

            }

        }

    );

    window.addEventListener(

        "pagehide",

        function () {

            stopVisualAnimations();

            stopCityAnimations();

        }

    );

    window.addEventListener(

        "pageshow",

        function () {

            visibilityCache = null;

            initializeVisualEffects();

            if (cityReady) {

                startCityAnimations(true);

            }

        }

    );


    /* =================================================
       REDUZIERTE BEWEGUNG
       ================================================= */

    function handleReducedMotion() {

        if (reducedMotion.matches) {

            stopVisualAnimations();

            stopCityAnimations();

            diamondReady = false;

            waterReady = false;

            if (diamondCanvas) {

                diamondCanvas.hidden = true;

            }

            if (diamondStage) {

                diamondStage.classList.remove("has-3d");

            }

            if (diamondSparkle) {

                diamondSparkle.classList.remove(
                    "is-dynamic"
                );

            }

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
