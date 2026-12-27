
document.addEventListener("DOMContentLoaded", function () {



    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll("nav a").forEach(link => {
        const linkPage = link.getAttribute("href").split("#")[0];

        if (linkPage === currentPage) {
            link.classList.add("active");
        }
    });




    const albumGrid = document.querySelector(".album-grid");

    if (albumGrid) {

        const searchBox = document.createElement("input");

        searchBox.type = "search";
        searchBox.placeholder = "Search images...";
        searchBox.className = "image-search";
        searchBox.setAttribute("aria-label", "Search gallery images");

        albumGrid.parentNode.insertBefore(searchBox, albumGrid);

        const albumItems = Array.from(
            albumGrid.querySelectorAll(".album-item")
        );

        searchBox.addEventListener("input", function () {

            const searchText = searchBox.value.toLowerCase().trim();

            albumItems.forEach(item => {

                const title = item.querySelector("h3")?.textContent.toLowerCase() || "";
                const imageAlt = item.querySelector("img")?.alt.toLowerCase() || "";

                const matches =
                    title.includes(searchText) ||
                    imageAlt.includes(searchText);

                item.style.display = matches ? "" : "none";

            });

        });
    }




    const images = document.querySelectorAll(".album-item img");

    if (images.length > 0) {

        const lightbox = document.createElement("div");

        lightbox.className = "lightbox";

        lightbox.innerHTML = `
            <button class="lightbox-close" aria-label="Close">&times;</button>
            <button class="lightbox-prev" aria-label="Previous image">&#10094;</button>
            <img src="" alt="Gallery preview">
            <button class="lightbox-next" aria-label="Next image">&#10095;</button>
            <p class="lightbox-caption"></p>
        `;

        document.body.appendChild(lightbox);

        const lightboxImage = lightbox.querySelector("img");
        const caption = lightbox.querySelector(".lightbox-caption");
        const closeButton = lightbox.querySelector(".lightbox-close");
        const prevButton = lightbox.querySelector(".lightbox-prev");
        const nextButton = lightbox.querySelector(".lightbox-next");

        let currentIndex = 0;

        function getVisibleImages() {
            return Array.from(images).filter(image =>
                image.closest(".album-item").style.display !== "none"
            );
        }

        function showImage(index) {

            const visibleImages = getVisibleImages();

            if (visibleImages.length === 0) return;

            currentIndex = (index + visibleImages.length) % visibleImages.length;

            const selectedImage = visibleImages[currentIndex];

            lightboxImage.src = selectedImage.src;
            lightboxImage.alt = selectedImage.alt;

            caption.textContent =
                selectedImage.closest(".album-item").querySelector("h3")?.textContent
                || selectedImage.alt;

            lightbox.classList.add("show");

            document.body.style.overflow = "hidden";
        }

        images.forEach(image => {

            image.addEventListener("click", function () {

                const visibleImages = getVisibleImages();

                const index = visibleImages.indexOf(image);

                if (index !== -1) {
                    showImage(index);
                }

            });

        });

        closeButton.addEventListener("click", closeLightbox);

        lightbox.addEventListener("click", function (event) {
            if (event.target === lightbox) {
                closeLightbox();
            }
        });

        prevButton.addEventListener("click", function (event) {
            event.stopPropagation();
            showImage(currentIndex - 1);
        });

        nextButton.addEventListener("click", function (event) {
            event.stopPropagation();
            showImage(currentIndex + 1);
        });

        function closeLightbox() {
            lightbox.classList.remove("show");
            document.body.style.overflow = "";
        }

        document.addEventListener("keydown", function (event) {

            if (!lightbox.classList.contains("show")) return;

            if (event.key === "Escape") {
                closeLightbox();
            }

            if (event.key === "ArrowRight") {
                showImage(currentIndex + 1);
            }

            if (event.key === "ArrowLeft") {
                showImage(currentIndex - 1);
            }

        });

    }




    const backToTop = document.createElement("button");

    backToTop.className = "back-to-top";
    backToTop.innerHTML = "↑";
    backToTop.setAttribute("aria-label", "Back to top");

    document.body.appendChild(backToTop);

    window.addEventListener("scroll", function () {

        if (window.scrollY > 300) {
            backToTop.classList.add("show");
        } else {
            backToTop.classList.remove("show");
        }

    });

    backToTop.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});
