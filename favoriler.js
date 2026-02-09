// APİKEYİM== 68ad81cff7cd9f4eae642c629a4a542e
const apiKey = "68ad81cff7cd9f4eae642c629a4a542e";
const url = "https://api.themoviedb.org/3";
const resimUrl = "https://image.tmdb.org/t/p/w500";

const favoriListesi = document.querySelector(".favori-listesi");

// LocalStorage'dan favorileri almak için;
let favoriler = JSON.parse(localStorage.getItem("favoriler")) || [];

if (favoriler.length === 0) {
  favoriListesi.innerHTML = "<p>Henüz favori eklenmiş film yok.</p>";
}

// Her favori ID için film bilgisi getirmek için;
favoriler.forEach(filmId => {
  fetch(`${url}/movie/${filmId}?api_key=${apiKey}&language=tr-TR`)
    .then(res => res.json())
    .then(film => {
      const poster = film.poster_path ? resimUrl + film.poster_path : "";

      favoriListesi.innerHTML += `
        <div class="col-md-3 mb-4">
          <div class="card h-100">
            <img src="${poster}" class="card-img-top" alt="${film.title}">
            <div class="card-body d-flex flex-column">
              <h6>${film.title}</h6>
              <button class="btn btn-warning btn-sm mt-auto" onclick="favoridenKaldir(${film.id}, this)">
                Favoriden Kaldır
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .catch(err => console.error("Favori film bilgisi alınamadı:", err));
});

// Favoriden kaldırma fonksiyonu ;
function favoridenKaldir(filmId, btn) {
  favoriler = favoriler.filter(id => id !== filmId);
  localStorage.setItem("favoriler", JSON.stringify(favoriler));
  if (btn && btn.closest(".col-md-3")) btn.closest(".col-md-3").remove();

  if (favoriler.length === 0) favoriListesi.innerHTML = "<p> Henüz favorilere eklenmiş film yok.</p>";
}

