const apiKey = "68ad81cff7cd9f4eae642c629a4a542e";
const url = "https://api.themoviedb.org/3";
const imgUrl = "https://image.tmdb.org/t/p/w500";

const params = new URLSearchParams(window.location.search);
const filmId = params.get("id");
const filmDetayDiv = document.querySelector(".film-detay");

function formatDate(dateStr) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function favoriyeEkle(id, title) {
  let favoriler = JSON.parse(localStorage.getItem("favoriler")) || [];
  if (!favoriler.includes(id)) {
    favoriler.push(id);
    localStorage.setItem("favoriler", JSON.stringify(favoriler));
    alert(`Favorilere eklendi: ${title}`);
  } else {
    alert("Bu film zaten favorilerde!");
  }
}

if (!filmId || !filmDetayDiv) {
  if(filmDetayDiv) filmDetayDiv.innerHTML = "<p>Film bulunamadı.</p>";
} else {
  filmDetayDiv.innerHTML = `
    <div class="card mb-4 placeholder-glow">
      <div class="row g-0">
        <div class="col-md-4">
          <div class="placeholder w-100" style="height:400px;"></div>
        </div>
        <div class="col-md-8">
          <div class="card-body">
            <h3 class="placeholder col-6"></h3>
            <p class="placeholder col-4"></p>
            <p class="placeholder col-3"></p>
            <p class="placeholder col-10"></p>
          </div>
        </div>
      </div>
    </div>
  `;

  Promise.all([
    fetch(`${url}/movie/${filmId}?api_key=${apiKey}&language=tr-TR`).then(r => r.json()),
    fetch(`${url}/movie/${filmId}/credits?api_key=${apiKey}&language=tr-TR`).then(r => r.json()),
    fetch(`${url}/movie/${filmId}/videos?api_key=${apiKey}&language=tr-TR`).then(r => r.json())
  ])
  .then(([film, credits, videos]) => {
    if (!film || film.success === false) {
      filmDetayDiv.innerHTML = "<p>Film bulunamadı.</p>";
      return;
    }

    const poster = film.poster_path
      ? imgUrl + film.poster_path
      : "https://via.placeholder.com/500x750?text=No+Image";

    const oyuncularHTML = credits.cast?.slice(0, 8).map(o => {
      const foto = o.profile_path
        ? imgUrl + o.profile_path
        : "https://via.placeholder.com/300x450?text=No+Image";

      return `
        <div class="col-6 col-md-3 mb-3 text-center">
          <img src="${foto}" class="img-fluid rounded mb-2" alt="${o.name}">
          <small>${o.name}</small>
        </div>
      `;
    }).join("") || "<p>Oyuncu bilgisi yok.</p>";

    const trailer = videos.results?.find(
      v => v.type === "Trailer" && v.site === "YouTube"
    );

    const trailerHTML = trailer
      ? `<div class="ratio ratio-16x9 mt-3">
           <iframe src="https://www.youtube.com/embed/${trailer.key}" allowfullscreen></iframe>
         </div>`
      : "<p class='mt-2'>Trailer bulunamadı.</p>";

    filmDetayDiv.innerHTML = `
      <div class="card mb-4">
        <div class="row g-0">
          <div class="col-md-4">
            <img src="${poster}" class="img-fluid rounded-start">
          </div>
          <div class="col-md-8">
            <div class="card-body">
              <h3>${film.title}</h3>
              <p><strong>Yayın Tarihi:</strong> ${formatDate(film.release_date)}</p>
              <p><strong>Puan:</strong> ⭐ ${film.vote_average.toFixed(1)}</p>
              <p>${film.overview}</p>
              <button class="btn btn-danger mb-3" onclick="favoriyeEkle(${film.id}, '${film.title.replace(/'/g,"")}')">
                ❤️ Favoriye Ekle
              </button>
              <h5>Oyuncular</h5>
              <div class="row">
                ${oyuncularHTML}
              </div>
              <h5 class="mt-3">Trailer</h5>
              ${trailerHTML}
            </div>
          </div>
        </div>
      </div>
    `;
  })
  .catch(err => {
    console.error(err);
    filmDetayDiv.innerHTML = "<p>Film detayı alınamadı.</p>";
  });
}
