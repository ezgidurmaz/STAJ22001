const apiKey = "22c9f0ae";
const searchBtn = document.getElementById("searchBtn");
const movieInput = document.getElementById("movieInput");
const moviesContainer = document.getElementById("movies");

searchBtn.addEventListener("click", async () => {
  const query = movieInput.value.trim();
  if (query === "") {
    alert("Lütfen bir film adı girin.");
    return;
  }

  const response = await fetch(`https://www.omdbapi.com/?s=${query}&apikey=${apiKey}`);
  const data = await response.json();

  moviesContainer.innerHTML = "";

  if (data.Response === "True") {
    data.Search.forEach((movie) => {
      const card = document.createElement("div");
      card.classList.add("movie-card");
      card.innerHTML = `
        <img src="${movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/180x270?text=No+Image'}" alt="${movie.Title}" />
        <h3>${movie.Title}</h3>
        <p>${movie.Year}</p>
        <button class="details-btn">Detayları Gör</button>
        <button class="favorite-btn">☆</button>
      `;

      // Detaylar
      const detailsBtn = card.querySelector(".details-btn");
      detailsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        showMovieDetails(movie.imdbID);
      });

      // Favori butonu
      const favoriteBtn = card.querySelector(".favorite-btn");
      favoriteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(movie);
      });

      moviesContainer.appendChild(card);
    });
  } else {
    moviesContainer.innerHTML = `<p>Film bulunamadı.</p>`;
  }
});

// Film detaylarını göster
async function showMovieDetails(imdbID) {
  const response = await fetch(`https://www.omdbapi.com/?i=${imdbID}&apikey=${apiKey}`);
  const data = await response.json();

  const modal = document.getElementById("movieModal");
  const modalDetails = document.getElementById("modalDetails");

  modalDetails.innerHTML = `
    <h2>${data.Title} (${data.Year})</h2>
    <p><strong>Tür:</strong> ${data.Genre}</p>
    <p><strong>Yönetmen:</strong> ${data.Director}</p>
    <p><strong>Oyuncular:</strong> ${data.Actors}</p>
    <p><strong>Konu:</strong> ${data.Plot}</p>
    <p><strong>IMDb Puanı:</strong> ${data.imdbRating}</p>
  `;

  modal.classList.remove("hidden");
}

// Favori işlemleri
function toggleFavorite(movie) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  const isAlreadyFavorited = favorites.some(fav => fav.imdbID === movie.imdbID);

  if (isAlreadyFavorited) {
    favorites = favorites.filter(fav => fav.imdbID !== movie.imdbID);
    alert("Favorilerden çıkarıldı!");
  } else {
    favorites.push(movie);
    alert("Favorilere eklendi!");
  }

  localStorage.setItem("favorites", JSON.stringify(favorites));
}

document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("movieModal").classList.add("hidden");
});
