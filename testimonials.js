const CLOUD_NAME = "dvnyyq3ru";
const UPLOAD_PRESET = "xdapq0dq";

const API_URL = "https://script.google.com/macros/s/AKfycbxlPtJuzw6bjTpN8iyh1r1t8dB5gWVJ7uwj7ppCb_i5Y3Z6mRRXhITZdVqdOOaRHVJG/exec";

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("testimonial-form");
    const container = document.getElementById("testimonial-cards");

    if (form) {

        const submitBtn = form.querySelector("button");

        form.addEventListener("submit", async (e) => {

            e.preventDefault();

            const name = document.getElementById("member-name").value.trim();
            const message = document.getElementById("testimonial-message").value.trim();

            const imageFile = document.getElementById("testimonial-image").files[0];

            if (!name || !message) {
                alert("Please fill all required fields.");
                return;
            }

            submitBtn.disabled = true;
            submitBtn.innerText = "Submitting...";

            let imageURL = "";

            try {

                // Upload profile image
                if (imageFile) {

                    const fd = new FormData();

                    fd.append("file", imageFile);
                    fd.append("upload_preset", UPLOAD_PRESET);

                    const res = await fetch(
                        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
                        {
                            method: "POST",
                            body: fd
                        }
                    );

                    const img = await res.json();

                    if (!res.ok || !img.secure_url) {
                        throw new Error("Image upload failed.");
                    }

                    imageURL = img.secure_url;
                }

                // Submit testimony
                const res = await fetch(API_URL, {
                    method: "POST",
                    body: JSON.stringify({
                        name,
                        message,
                        imageURL
                    })
                });

                if (!res.ok) {
                    throw new Error("Submission failed.");
                }

                form.reset();

                alert("🙏 Your testimony has been submitted successfully!");

                loadTestimonials(container);

            } catch (err) {

                console.error(err);

                alert("❌ Failed to submit testimony. Please try again.");

            } finally {

                submitBtn.disabled = false;
                submitBtn.innerText = "Submit Testimony";

            }

        });

    }

    loadTestimonials(container);

});


// ======================================
// LOAD TESTIMONIALS
// ======================================

async function loadTestimonials(container) {

    if (!container) return;

    try {

        const res = await fetch(API_URL);

        if (!res.ok) throw new Error("Unable to load testimonies.");

        const data = await res.json();

        container.innerHTML = "";

        data.slice().reverse().forEach((t, index) => {

            if (!t.message) return;

            const card = document.createElement("div");

            card.className = "testimonial-card fade-in";

            // Header
            const header = document.createElement("div");
            header.className = "testimonial-header";

            const img = document.createElement("img");

            img.className = "dp";
            img.src = t.imageURL || "default-user.png";
            img.alt = "Member profile";

            img.onerror = () => {
                img.src = "default-user.png";
            };

            const details = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = t.name || "Anonymous";

            const date = document.createElement("div");
            date.className = "date";
            date.textContent = t.date || "";

            details.append(name, date);

            header.append(img, details);

            // Stars
            const stars = document.createElement("div");
            stars.className = "testimonial-stars";
            stars.textContent = "★★★★★";
            stars.setAttribute("aria-label", "Testimony");

            // Quotation
            const quote = document.createElement("div");
            quote.className = "quote-mark";
            quote.textContent = "“";

            // Message
            const message = document.createElement("p");
            message.className = "testimonial-message";
            message.textContent = t.message;

            // Reactions
            const reactions = document.createElement("div");
            reactions.className = "reactions";

            const likeBtn = createReactionButton(
                "like-btn",
                "👍",
                "Like",
                t.likes || 0
            );

            const loveBtn = createReactionButton(
                "love-btn",
                "❤️",
                "Love",
                t.love || 0
            );

            const amenBtn = createReactionButton(
                "amen-btn",
                "🙏",
                "Amen",
                t.amen || 0
            );

            reactions.append(likeBtn, loveBtn, amenBtn);

            card.append(
                header,
                stars,
                quote,
                message,
                reactions
            );

            likeBtn.addEventListener("click", () =>
                sendReaction(t.id, "likes", likeBtn)
            );

            loveBtn.addEventListener("click", () =>
                sendReaction(t.id, "love", loveBtn)
            );

            amenBtn.addEventListener("click", () =>
                sendReaction(t.id, "amen", amenBtn)
            );

            container.appendChild(card);

        });

    } catch (err) {

        console.error("Failed to load testimonies:", err);

        container.innerHTML =
            "<p>Unable to load testimonies. Please try again later.</p>";

    }

}


// ======================================
// CREATE REACTION BUTTON
// ======================================

function createReactionButton(className, icon, label, count) {

    const button = document.createElement("button");

    button.type = "button";
    button.className = className;

    button.innerHTML = `
        <span>${icon}</span>
        <span>${label}</span>
        <span class="reaction-count">${count}</span>
    `;

    return button;

}


// ======================================
// SEND REACTIONS
// ======================================

async function sendReaction(testimonialId, type, button) {

    if (!testimonialId) return;

    const storageKey = `kfgc_reaction_${testimonialId}_${type}`;

    if (localStorage.getItem(storageKey)) {

        alert("You have already reacted to this testimony.");

        return;

    }

    const countElement = button.querySelector(".reaction-count");

    const currentCount = parseInt(countElement.textContent) || 0;

    button.disabled = true;

    try {

        await fetch(
            `${API_URL}?id=${encodeURIComponent(testimonialId)}&react=${encodeURIComponent(type)}`,
            { method: "POST" }
        );

        localStorage.setItem(storageKey, "true");

        countElement.textContent = currentCount + 1;

        button.classList.add("reacted");

    } catch (err) {

        console.error("Reaction failed:", err);

        alert("Unable to send reaction. Please try again.");

    } finally {

        button.disabled = false;

    }

        }
