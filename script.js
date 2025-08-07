 const searchBar = document.getElementById("search-bar");
    const searchResults = document.getElementById("search-results");
    const audio = document.getElementById("audio");
    const cover = document.getElementById("cover");
    const title = document.getElementById("title");
    const artist = document.getElementById("artist");
    const btnPlay = document.getElementById("btn-play");
    const btnPause = document.getElementById("btn-pause");
    const btnNext = document.getElementById("btn-next");
    const progress = document.getElementById("progress");
    const favoritesList = document.getElementById("favorites-list");
    const recentList = document.getElementById("recent-list");

    let songs = [];
    let currentIndex = 0;
    let favorites = [];
    let recent = [];

    async function fetchSongs(query = "lofi") {
      const res = await fetch(`https://corsproxy.io/?https://api.deezer.com/search?q=${query}`);
      const data = await res.json();
      songs = data.data.map(track => ({
        title: track.title,
        artist: track.artist.name,
        preview: track.preview,
        cover: track.album.cover
      }));
      displaySearchResults();
      loadSong(0);
    }

    function displaySearchResults() {
      searchResults.innerHTML = "";
      songs.forEach((song, index) => {
        const div = document.createElement("div");
        div.classList.add("result-item");
        div.innerHTML = `
          <img src="${song.cover}" alt="cover" />
          <div style="flex-grow: 1;">
            <div><strong>${song.title}</strong></div>
            <div>${song.artist}</div>
          </div>
          <button class="fav-btn" title="Ajouter aux favoris">❤️</button>
        `;
        // Clic sur la ligne = jouer la chanson
        div.addEventListener("click", () => {
          currentIndex = index;
          loadSong(currentIndex);
        });
        // Clic sur le bouton favori = ajouter aux favoris sans jouer
        const favBtn = div.querySelector(".fav-btn");
        favBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          addToFavorites(song);
        });
        searchResults.appendChild(div);
      });
    }

    function loadSong(index) {
      const song = songs[index];
      if (!song) return;
      cover.src = song.cover;
      title.textContent = song.title;
      artist.textContent = song.artist;
      audio.src = song.preview;
      audio.play();
      updateRecents(song);
      highlightButton("play");
    }

    btnPlay.addEventListener("click", () => {
      audio.play();
      highlightButton("play");
    });

    btnPause.addEventListener("click", () => {
      audio.pause();
      highlightButton("pause");
    });

    btnNext.addEventListener("click", () => {
      currentIndex = (currentIndex + 1) % songs.length;
      loadSong(currentIndex);
    });

    function highlightButton(type) {
      btnPlay.classList.remove("active");
      btnPause.classList.remove("active");
      if (type === "play") btnPlay.classList.add("active");
      if (type === "pause") btnPause.classList.add("active");
    }

    audio.addEventListener("timeupdate", () => {
      progress.value = (audio.currentTime / audio.duration) * 100 || 0;
    });

    progress.addEventListener("input", () => {
      audio.currentTime = (progress.value / 100) * audio.duration;
    });

    function updateRecents(song) {
      recent.unshift(song);
      if (recent.length > 5) recent.pop();
      renderRecent();
    }

    function renderRecent() {
      recentList.innerHTML = "";
      recent.forEach(song => {
        const img = document.createElement("img");
        img.src = song.cover;
        recentList.appendChild(img);
      });
    }

    searchBar.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        fetchSongs(searchBar.value);
      }
    });

    fetchSongs();
  
    // Gérer les favoris
    function renderFavorites() {
      favoritesList.innerHTML = "";
      favorites.forEach(song => {
        const img = document.createElement("img");
        img.src = song.cover;
        favoritesList.appendChild(img);
      });
    }

    // Ajout aux favoris avec toutes les infos du morceau
    function addToFavorites(song) {
      if (!favorites.find(f => f.title === song.title && f.artist === song.artist)) {
        favorites.push({
          title: song.title,
          artist: song.artist,
          cover: song.cover,
          preview: song.preview
        });
        renderFavorites();
      }
    }