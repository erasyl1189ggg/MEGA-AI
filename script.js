
/* =====================================
   MEGA AI — JAVASCRIPT
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const promptInput = document.getElementById("prompt");
    const photoInput = document.getElementById("photo");
    const uploadArea = document.getElementById("uploadArea");
    const generateBtn = document.getElementById("generateBtn");
    const status = document.getElementById("status");
    const result = document.getElementById("result");

    const duration = document.getElementById("duration");
    const language = document.getElementById("language");
    const voice = document.getElementById("voice");
    const quality = document.getElementById("quality");

    const tabs = document.querySelectorAll(".tab");

    let currentType = "text";
    let selectedPhoto = null;

    function updateMode() {

        if (currentType === "text") {
            uploadArea.style.display = "none";
        } else {
            uploadArea.style.display = "flex";
        }

        if (currentType === "text") {
            promptInput.placeholder =
                "Қандай видео жасағың келеді? Идеяңды жаз...";
        }

        if (currentType === "photo") {
            promptInput.placeholder =
                "Фотосуретте қандай қозғалыс болғанын қалайсың?";
        }

        if (currentType === "talking") {
            promptInput.placeholder =
                "Фотодағы адам не айтуы керек? Мәтінді жаз...";
        }

        status.textContent = "";
        result.innerHTML = "";
    }

    tabs.forEach(function (tab) {

        tab.addEventListener("click", function () {

            tabs.forEach(function (item) {
                item.classList.remove("active");
            });

            tab.classList.add("active");
            currentType = tab.dataset.type;
            updateMode();

        });

    });

    updateMode();

    photoInput.addEventListener("change", function () {

        const file = photoInput.files[0];

        if (!file) {
            selectedPhoto = null;
            return;
        }

        if (!file.type.startsWith("image/")) {
            status.textContent = "Тек фотосурет файлдарын таңда!";
            photoInput.value = "";
            selectedPhoto = null;
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            status.textContent =
                "Фотосурет көлемі 10 MB-тан аспауы керек!";
            photoInput.value = "";
            selectedPhoto = null;
            return;
        }

        selectedPhoto = file;
        status.textContent = "✓ Фотосурет сәтті жүктелді!";

        const oldPreview =
            document.getElementById("photoPreview");

        if (oldPreview) {
            oldPreview.remove();
        }

        const preview = document.createElement("img");

        preview.id = "photoPreview";
        preview.src = URL.createObjectURL(file);
        preview.alt = "Жүктелген фотосурет";

        preview.style.width = "100%";
        preview.style.maxHeight = "220px";
        preview.style.objectFit = "contain";
        preview.style.borderRadius = "12px";
        preview.style.marginTop = "15px";

        uploadArea.appendChild(preview);

    });

    generateBtn.addEventListener("click", async function () {

        const prompt = promptInput.value.trim();

        const seconds = duration.value;
        const selectedLanguage = language.value;
        const selectedVoice = voice.value;
        const selectedQuality = quality.value;

        if (!prompt) {
            status.textContent =
                "Алдымен видео сипаттамасын жаз!";
            promptInput.focus();
            return;
        }

        if (
            (currentType === "photo" ||
             currentType === "talking") &&
            !selectedPhoto
        ) {
            status.textContent =
                "Алдымен фотосурет жүкте!";
            return;
        }

        generateBtn.disabled = true;
        generateBtn.textContent = "⏳ Өтінім дайындалуда...";

        status.textContent =
            "MEGA AI: Генерация параметрлері тексерілуде...";

        result.innerHTML = "";

        const videoSettings = {
            type: currentType,
            prompt: prompt,
            duration: Number(seconds),
            language: selectedLanguage,
            voice: selectedVoice,
            quality: selectedQuality,
            photo: selectedPhoto
        };

        console.log("MEGA AI VIDEO SETTINGS:", {
            type: videoSettings.type,
            prompt: videoSettings.prompt,
            duration: videoSettings.duration,
            language: videoSettings.language,
            voice: videoSettings.voice,
            quality: videoSettings.quality,
            photo: videoSettings.photo
                ? videoSettings.photo.name
                : null
        });

        try {

            await new Promise(function (resolve) {
                setTimeout(resolve, 700);
            });

            status.textContent =
                "✓ Барлық параметр дайын! AI серверін қосу қажет.";

            result.innerHTML = `
                <div style="
                    padding:20px;
                    margin-top:15px;
                    background:rgba(145,85,255,0.10);
                    border:1px solid rgba(145,85,255,0.3);
                    border-radius:12px;
                    color:#d4c3ff;
                    text-align:center;
                    line-height:1.8;
                ">
                    <strong>✦ MEGA AI</strong>
                    <p>
                        Өтінім параметрлері сәтті дайындалды.
                    </p>
                    <p style="font-size:12px;color:#aaaac0;">
                        Нақты видео жасау үшін AI API және
                        серверді қосу қажет.
                    </p>
                </div>
            `;

            console.log(
                "MEGA AI: API қосуға дайын.",
                videoSettings
            );

        } catch (error) {

            status.textContent =
                "Қате пайда болды: " + error.message;

            console.error("MEGA AI ERROR:", error);

        } finally {

            generateBtn.disabled = false;
            generateBtn.textContent = "✦ Видео генерациялау";

        }

    });

    document.querySelectorAll('a[href^="#"]').forEach(
        function (link) {

            link.addEventListener("click", function (event) {

                const target = document.querySelector(
                    link.getAttribute("href")
                );

                if (target) {
                    event.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth"
                    });
                }

            });

        }
    );

    console.log("MEGA AI: JavaScript successfully loaded!");

});
