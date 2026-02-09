
document.addEventListener("DOMContentLoaded", () => {
  const apiKey = "68ad81cff7cd9f4eae642c629a4a542e";
  const url = "https://api.themoviedb.org/3";
  const resimUrl = "https://image.tmdb.org/t/p/w500";

  const kategoriSelect = document.querySelector(".kategori-select");
  const filmListesi = document.querySelector(".kategori-film-listesi");
  const sayfalamaAlan = document.querySelector(".sayfalama");

  let aktifKategori = null;
  let aktifSayfa = 1;
  let toplamSayfa = 1;

  // Kategorileri getirmek için;
  fetch(`${url}/genre/movie/list?api_key=${apiKey}&language=tr-TR`)
    .then(res => res.json())
    .then(data => {
      data.genres.forEach(kategori => {
        kategoriSelect.innerHTML += `
          <option value="${kategori.id}">${kategori.name}</option>
        `;
      });
    })
    .catch(err => console.error("Kategori listesi alınamadı:", err));

  
  kategoriSelect.addEventListener("change", e => {
    aktifKategori = e.target.value;
    aktifSayfa = 1;

    if (!aktifKategori) {
      filmListesi.innerHTML = "";
      sayfalamaAlan.innerHTML = "";
      return;
    }

    filmleriGetir();
  });

  // Filmleri getirmek için;
  function filmleriGetir() {
    fetch(`${url}/discover/movie?api_key=${apiKey}&with_genres=${aktifKategori}&page=${aktifSayfa}&language=tr-TR`)
      .then(res => res.json())
      .then(data => {
        toplamSayfa = data.total_pages;
        filmleriGoster(data.results);
        sayfalamaGoster();
      })
      .catch(err => console.error("Filmler alınamadı:", err));
  }

  // Filmleri göstermek için;
  function filmleriGoster(filmler) {
    filmListesi.innerHTML = "";

    filmler.forEach(film => {
      filmListesi.innerHTML += `
        <div class="col-md-3 mb-4">
          <div class="card bg-secondary text-light h-100">
            <img src="${resimUrl + film.poster_path}" class="card-img-top">
            <div class="card-body d-flex flex-column">
              <h6>${film.title}</h6>
              <p>⭐ ${film.vote_average.toFixed(1)}</p>
              <a href="film-detay.html?id=${film.id}" class="btn btn-info btn-sm mb-2">Detay</a>
              <button class="btn btn-danger btn-sm mt-auto" onclick="favoriyeEkle(${film.id})">
                Favoriye Ekle
              </button>
            </div>
          </div>
        </div>
      `;
    });
  }

  // Sayfalama göstermek için;
  function sayfalamaGoster() {
    sayfalamaAlan.innerHTML = "";

    if (aktifSayfa > 1) {
      sayfalamaAlan.innerHTML += `
        <button class="btn btn-outline-light me-2" onclick="sayfaDegistir(${aktifSayfa - 1})">⬅ Önceki</button>
      `;
    }

    sayfalamaAlan.innerHTML += `
      <span class="btn btn-light disabled">${aktifSayfa} / ${toplamSayfa}</span>
    `;

    if (aktifSayfa < toplamSayfa) {
      sayfalamaAlan.innerHTML += `
        <button class="btn btn-outline-light ms-2" onclick="sayfaDegistir(${aktifSayfa + 1})">Sonraki ➡</button>
      `;
    }
  }

  // Sayfa değiştirmek için;
  window.sayfaDegistir = function(sayfa) {
    aktifSayfa = sayfa;
    filmleriGetir();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Favorilere eklemek için;
  window.favoriyeEkle = function(id) {
    let favoriler = JSON.parse(localStorage.getItem("favoriler")) || [];

    if (!favoriler.includes(id)) {
      favoriler.push(id);
      localStorage.setItem("favoriler", JSON.stringify(favoriler));
      alert("Favorilere eklendi!");
    } else {
      alert("Bu film zaten favorilerde mevcut!");
    }
  }
});
