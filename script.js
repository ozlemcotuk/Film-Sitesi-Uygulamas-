const apiKey = "68ad81cff7cd9f4eae642c629a4a542e";
const url = "https://api.themoviedb.org/3";
const imgUrl = "https://image.tmdb.org/t/p/w500";

const filmListesi = document.querySelector(".film-listesi");
const pagination = document.querySelector(".pagination");
const aramaForm = document.querySelector("#aramaForm");
const searchInput = document.querySelector("#searchInput");

let currentPage = 1;
let currentQuery = "";

//  URL parametreleri ;
const params = new URLSearchParams(window.location.search);
currentQuery = params.get("q") || "";
currentPage = Number(params.get("page")) || 1;
searchInput.value = currentQuery;

//  Skeleton  Yapısı;
function skeletonGoster() {
  filmListesi.innerHTML = "";
  for (let i = 0; i < 8; i++) {
    filmListesi.innerHTML += `
      <div class="col-md-3 mb-4">
        <div class="card placeholder-glow">
          <div class="placeholder w-100" style="height:300px;"></div>
          <div class="card-body">
            <h6 class="placeholder col-6"></h6>
            <p class="placeholder col-4"></p>
          </div>
        </div>
      </div>
    `;
  }
};

//  Filmleri Listelemek için;
function filmleriGetir(endpoint, page = 1) {
  skeletonGoster();

  fetch(`${endpoint}&page=${page}`)
    .then(res => res.json())
    .then(data => {
      filmListesi.innerHTML = "";

      data.results.forEach(film => {
        const poster = film.poster_path
          ? imgUrl + film.poster_path
          : "https://via.placeholder.com/500x750?text=No+Image";

        filmListesi.innerHTML += `
          <div class="col-md-3 mb-4">
            <div class="card h-100 bg-secondary text-light">
              <a href="film-detay.html?id=${film.id}">
                <img src="${poster}" class="card-img-top">
              </a>
              <div class="card-body">
                <h6>${film.title}</h6>
                <p>⭐ ${film.vote_average.toFixed(1)}</p>
                <button class="btn btn-danger btn-sm w-100" onclick="favoriyeEkle(${film.id}, '${film.title.replace(/'/g, "")}')">
                  Favoriye Ekle
                </button>
              </div>
            </div>
          </div>
        `;
      });

      paginationOlustur(data.total_pages);
      urlGuncelle();
    })
    .catch(() => {
      filmListesi.innerHTML = "<p>Filmler yüklenemedi.</p>";
    });
}

//  Popüler Filmler getirmek için;
function populerFilmler() {
  currentQuery = "";
  filmleriGetir(`${url}/movie/popular?api_key=${apiKey}&language=tr-TR`, currentPage);
}

/* Arama */
function filmAra(query, page = 1) {
  currentQuery = query;
  filmleriGetir(
    `${url}/search/movie?api_key=${apiKey}&language=tr-TR&query=${query}`,
    page
  );
}

// Pagination ;
function paginationOlustur(totalPages) {
  pagination.innerHTML = "";

  if (currentPage > 1) {
    pagination.innerHTML += `
      <button class="btn btn-outline-light me-2" onclick="sayfaDegistir(${currentPage - 1})">
        ← Önceki
      </button>
    `;
  }

  if (currentPage < totalPages) {
    pagination.innerHTML += `
      <button class="btn btn-outline-light" onclick="sayfaDegistir(${currentPage + 1})">
        Sonraki →
      </button>
    `;
  }
}

function sayfaDegistir(page) {
  currentPage = page;
  currentQuery
    ? filmAra(currentQuery, currentPage)
    : populerFilmler();
}

// URL Güncelleme;
function urlGuncelle() {
  if (currentQuery) {
    history.pushState(null, "", `?q=${currentQuery}&page=${currentPage}`);
  } else {
    history.pushState(null, "", `?page=${currentPage}`);
  }
}

// Favoriler  Bölümü;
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

//  Arama  butonu ;
aramaForm.addEventListener("submit", e => {
  e.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;
  currentPage = 1;
  filmAra(query, currentPage);
});

// Sayfa Yüklenince ;
if (currentQuery) {
  filmAra(currentQuery, currentPage);
} else {
  populerFilmler();
};
