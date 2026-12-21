/* ==========================================
   To You, With Love — beginner-friendly JS
   Edit the letters and appreciation messages
   in the arrays below to personalize the gift.
   ========================================== */

const letters = [
  {
    category: "When You're Sad",
    title: "When You're Sad",
    body: "If today feels heavy, please remember that you do not have to carry it alone. You are allowed to pause, to feel everything, and to be gentle with yourself. I hope you know that your sadness does not make you less lovable—it makes you human, and you are still wonderfully worthy of care."
  },
  {
    category: "When You Miss Me",
    title: "When You Miss Me",
    body: "If you are reading this because you miss me, I hope you know that somewhere, I am missing you too. I miss the ease of talking to you, the little pauses that say more than words, and the feeling that an ordinary moment became special simply because you were there."
  },
  {
    category: "When You Feel Tired",
    title: "When You Feel Tired",
    body: "You do not have to be strong every moment. You are allowed to pause, breathe, and let the world wait for you. You have already carried so much. Please be gentle with yourself tonight—you are worthy of rest, care, and a soft place to land."
  },
  {
    category: "When You Doubt Yourself",
    title: "When You Doubt Yourself",
    body: "Please remember that your worth is not measured by your most productive day or your most polished moment. You are valuable because of who you are—the kindness in you, the way you notice things, and the beautiful person you are becoming."
  },
  {
    category: "When You Can't Sleep",
    title: "When You Can't Sleep",
    body: "Let the thoughts that are keeping you awake soften for a moment. Tomorrow can wait until morning. For now, breathe slowly and remember that you have survived every difficult night before this one. You are safe to rest, even if sleep takes its time."
  },
  {
    category: "Things I Appreciate About You",
    title: "Things I Appreciate About You",
    body: "I appreciate the thoughtfulness in your smallest gestures. I appreciate the way you make people feel seen, the things that make you laugh, and the quiet details that make you unmistakably you. The more I notice, the more grateful I become."
  },
  {
    category: "A Letter Just Because",
    title: "A Letter Just Because",
    body: "There is no occasion for this letter. I just wanted to leave a small piece of affection somewhere you could find it. In case no one has told you today: you matter, you are loved, and the world feels warmer with you in it."
  },
  {
    category: "Goodnight, My Favorite Person",
    title: "Goodnight, My Favorite Person",
    body: "Before you close your eyes, I hope you leave today's worries where they belong—behind you. Rest your mind, soften your shoulders, and remember that you are cared for more than you know. Goodnight, favorite person. I hope tomorrow brings you something gentle."
  }
];

const appreciationMessages = [
  "I appreciate the time you spend with me.",
  "I love listening to your stories.",
  "Thank you for letting me know you.",
  "I appreciate even the smallest things you do.",
  "You deserve to be appreciated, even on ordinary days.",
  "I admire the kindness you carry so naturally."
];

const SUPABASE_BUCKET = "media";
const SUPABASE_TABLE = "media_items";
const supabaseClient =
  window.supabase && window.SUPABASE_CONFIG
    ? window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.anonKey)
    : null;

// Local storage keeps the uploaded album and any edited letter text between visits.
const storage = {
  photos: "to-you-with-love-photos",
  letters: "to-you-with-love-letters"
};

function loadSaved(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    alert("This browser could not save the item. Try a smaller photograph.");
  }
}

const landing = document.querySelector("#landing");
const scrapbook = document.querySelector("#scrapbook");
const openButtons = [document.querySelector("#open-surprise"), document.querySelector("#open-surprise-text")];

// Open the envelope, then reveal the scrapbook with a smooth transition.
openButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (landing.classList.contains("is-opening")) return;
    landing.classList.add("is-opening");
    window.setTimeout(() => {
      landing.hidden = true;
      scrapbook.hidden = false;
      window.scrollTo(0, 0);
    }, 650);
  });
});

// Mobile navigation
const navToggle = document.querySelector("#nav-toggle");
const navLinks = document.querySelector("#nav-links");
navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

// Render the editable letter collection.
let savedLetters = loadSaved(storage.letters, letters);
const letterGrid = document.querySelector("#letter-grid");
const letterModal = document.querySelector("#letter-modal");

function renderLetters() {
  letterGrid.innerHTML = "";
  savedLetters.forEach((letter, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "letter-envelope";
    button.setAttribute("aria-label", `Open ${letter.title}`);
    button.innerHTML = `
      <span class="envelope-flap-card"></span>
      <span class="envelope-label">
        <small>Letter ${String(index + 1).padStart(2, "0")}</small>
        <strong>${escapeHTML(letter.title)}</strong>
      </span>
      <span class="envelope-seal">♥</span>
    `;
    button.addEventListener("click", () => openLetter(letter));
    letterGrid.append(button);
  });
}

function openLetter(letter) {
  document.querySelector("#letter-category").textContent = letter.category;
  document.querySelector("#letter-title").textContent = letter.title;
  document.querySelector("#letter-body").textContent = letter.body;
  letterModal.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector("#close-letter").focus();
}

function closeLetter() {
  letterModal.hidden = true;
  document.body.style.overflow = "";
}

document.querySelector("#close-letter").addEventListener("click", closeLetter);
letterModal.addEventListener("click", (event) => {
  if (event.target === letterModal) closeLetter();
});

// Render appreciation cards.
const appreciationGrid = document.querySelector("#appreciation-grid");
appreciationMessages.forEach((message, index) => {
  const card = document.createElement("article");
  card.className = "appreciation-card";
  card.innerHTML = `<span>${String(index + 1).padStart(2, "0")}</span><p>${escapeHTML(message)}</p>`;
  appreciationGrid.append(card);
});

// Photo album: standard file input, canvas compression, and Supabase Storage.
let photos = loadSaved(storage.photos, []);
const photoUpload = document.querySelector("#photo-upload");
const photoForm = document.querySelector("#photo-form");
const photoGrid = document.querySelector("#photo-grid");
const emptyAlbum = document.querySelector("#empty-album");
let pendingPhotos = [];

photoUpload.addEventListener("change", async (event) => {
  const files = Array.from(event.target.files);
  if (!files.length) return;
  pendingPhotos = [];
  try {
    pendingPhotos = await Promise.all(files.map(compressImage));
    document.querySelector("#photo-caption").value = files[0].name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
    document.querySelector("#photo-date").value = new Date().toISOString().slice(0, 10);
    photoForm.hidden = false;
    document.querySelector("#photo-caption").focus();
  } catch {
    alert("That image could not be opened. Please try another photograph.");
  }
  event.target.value = "";
});

photoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!pendingPhotos.length) return;
  const submitButton = photoForm.querySelector('[type="submit"]');
  submitButton.disabled = true;

  const photo = {
    caption: document.querySelector("#photo-caption").value.trim() || "A little moment",
    date: document.querySelector("#photo-date").value
  };

  try {
    if (supabaseClient) {
      const savedPhotos = await Promise.all(pendingPhotos.map(async (pendingPhoto) => {
        const compressedBlob = await (await fetch(pendingPhoto)).blob();
        const file = new File([compressedBlob], "photo.jpg", { type: "image/jpeg" });
        const data = await saveRemoteMedia(file, "photos", {
          type: "photo",
          caption: photo.caption,
          date: photo.date
        });
        return {
          id: data.id,
          src: data.public_url,
          caption: data.caption,
          date: data.date,
          storagePath: data.storage_path,
          isRemote: true
        };
      }));
      photos.unshift(...savedPhotos);
    } else {
      const localPhotos = pendingPhotos.map((pendingPhoto, index) => ({
        id: Date.now() + index,
        src: pendingPhoto,
        caption: photo.caption,
        date: photo.date
      }));
      photos.unshift(...localPhotos);
      save(storage.photos, photos);
      alert("Supabase is unavailable. This photograph was saved on this device instead.");
    }

    pendingPhotos = [];
    photoForm.hidden = true;
    photoForm.reset();
    renderPhotos();
  } catch (error) {
    console.error("Could not save photograph", error);
    alert("The photograph could not be saved to Supabase. Please try again.");
  } finally {
    submitButton.disabled = false;
  }
});

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 1200;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", .76));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderPhotos() {
  photoGrid.innerHTML = "";
  emptyAlbum.hidden = photos.length > 0;
  photos.forEach((photo) => {
    const article = document.createElement("article");
    article.className = "polaroid";
    article.innerHTML = `
      <button class="photo-button" type="button" aria-label="View ${escapeHTML(photo.caption)}">
        <img src="${photo.src}" alt="${escapeHTML(photo.caption)}" />
      </button>
      <div class="photo-copy">
        <span>${formatDate(photo.date)}</span>
        <h3>${escapeHTML(photo.caption)}</h3>
      </div>
      <button class="remove-photo" type="button" aria-label="Remove ${escapeHTML(photo.caption)}">×</button>
    `;
    article.querySelector("button").addEventListener("click", () => openPhoto(photo));
    article.querySelector(".remove-photo").addEventListener("click", () => removePhoto(photo.id));
    photoGrid.append(article);
  });
}

async function removePhoto(photoId) {
  const photo = photos.find((item) => item.id === photoId);
  if (!photo) return;
  if (!confirm(`Remove "${photo.caption}" from your album?`)) return;

  try {
    if (photo.isRemote) await deleteRemoteMedia(photo);
    photos = photos.filter((item) => item.id !== photoId);
    if (!photo.isRemote) save(storage.photos, photos);
    renderPhotos();
  } catch (error) {
    console.error("Could not remove photograph", error);
    alert("The photograph could not be removed from Supabase.");
  }
}

const photoModal = document.querySelector("#photo-modal");
function openPhoto(photo) {
  document.querySelector("#preview-image").src = photo.src;
  document.querySelector("#preview-image").alt = photo.caption;
  document.querySelector("#preview-caption").textContent = `${photo.caption}${photo.date ? " · " + formatDate(photo.date) : ""}`;
  photoModal.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector("#close-photo").focus();
}

function closePhoto() {
  photoModal.hidden = true;
  document.body.style.overflow = "";
}
document.querySelector("#close-photo").addEventListener("click", closePhoto);
photoModal.addEventListener("click", (event) => {
  if (event.target === photoModal) closePhoto();
});

// Keyboard support for modal dialogs.
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!letterModal.hidden) closeLetter();
  if (!photoModal.hidden) closePhoto();
});

// Dedicated music collection. This playlist only contains a song with real audio.
let songs = [
  {
    title: "ILYSB",
    artist: "LANY",
    source: "music/ILYSB.mp3",
    message: "This one feels like late-night conversations, quiet smiles, and the kind of feeling that stays with you."
  }
];

const music = document.querySelector("#music-player");
const musicPlay = document.querySelector("#music-play");
const musicPrev = document.querySelector("#music-prev");
const musicNext = document.querySelector("#music-next");
const musicProgress = document.querySelector("#music-progress");
const musicVolume = document.querySelector("#music-volume");
const currentTime = document.querySelector("#current-time");
const duration = document.querySelector("#duration");
const playerTitle = document.querySelector("#player-title");
const playerArtist = document.querySelector("#player-artist");
const playerMessage = document.querySelector("#player-message");
const songList = document.querySelector("#song-list");
const showAddSong = document.querySelector("#show-add-song");
const addSongForm = document.querySelector("#add-song-form");
const cancelAddSong = document.querySelector("#cancel-add-song");
const songCount = document.querySelector("#song-count");
let currentSong = 0;

function renderPlaylist() {
  songList.innerHTML = "";
  songs.forEach((song, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "song-card";
    button.innerHTML = `
      <span class="song-cover" aria-hidden="true">♫</span>
      <span class="song-copy">
        <strong>${escapeHTML(song.title)}</strong>
        <small>${escapeHTML(song.artist)}</small>
        <span class="song-message">${escapeHTML(song.message)}</span>
      </span>
      <span class="song-state" aria-hidden="true">${index === currentSong ? "▶" : "♪"}</span>
      <span class="remove-song" role="button" tabindex="0" aria-label="Remove ${escapeHTML(song.title)}">×</span>
    `;
    button.addEventListener("click", () => selectSong(index, true));
    const removeButton = button.querySelector(".remove-song");
    removeButton.addEventListener("click", (event) => {
      event.stopPropagation();
      removeSong(index);
    });
    removeButton.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        removeSong(index);
      }
    });
    songList.append(button);
  });
  updatePlaylistState();
  songCount.textContent = `${songs.length} real audio ${songs.length === 1 ? "track" : "tracks"}`;
}

async function removeSong(index) {
  const song = songs[index];
  if (!song) return;
  if (!confirm(`Remove "${song.title}" from your playlist?`)) return;

  try {
    if (song.isRemote) await deleteRemoteMedia(song);
  } catch (error) {
    console.error("Could not remove song", error);
    alert("The song could not be removed from Supabase.");
    return;
  }

  const wasCurrent = index === currentSong;
  const wasPlaying = !music.paused;
  music.pause();
  if (song.source.startsWith("blob:")) URL.revokeObjectURL(song.source);
  songs.splice(index, 1);

  if (songs.length === 0) {
    music.removeAttribute("src");
    music.load();
    playerTitle.textContent = "No songs";
    playerArtist.textContent = "Add a song to begin";
    playerMessage.textContent = "";
    musicPlay.disabled = true;
  } else {
    currentSong = wasCurrent ? Math.min(index, songs.length - 1) : (index < currentSong ? currentSong - 1 : currentSong);
    selectSong(currentSong, wasPlaying);
  }

  renderPlaylist();
  musicPrev.disabled = songs.length < 2;
  musicNext.disabled = songs.length < 2;
}

function selectSong(index, shouldPlay = false) {
  currentSong = (index + songs.length) % songs.length;
  const song = songs[currentSong];
  music.src = song.source;
  music.load();
  playerTitle.textContent = song.title;
  playerArtist.textContent = song.artist;
  playerMessage.textContent = song.message;
  musicProgress.value = 0;
  currentTime.textContent = "0:00";
  duration.textContent = "0:00";
  updatePlaylistState();
  if (shouldPlay) music.play();
}

function updatePlaylistState() {
  songList.querySelectorAll(".song-card").forEach((card, index) => {
    card.classList.toggle("is-current", index === currentSong);
    card.querySelector(".song-state").textContent = index === currentSong ? (music.paused ? "▶" : "Ⅱ") : "♪";
  });
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

musicPlay.addEventListener("click", () => {
  if (music.paused) music.play();
  else music.pause();
});
musicPrev.addEventListener("click", () => selectSong(currentSong - 1, true));
musicNext.addEventListener("click", () => selectSong(currentSong + 1, true));

music.addEventListener("play", () => {
  musicPlay.textContent = "Ⅱ";
  musicPlay.setAttribute("aria-label", "Pause music");
  updatePlaylistState();
});
music.addEventListener("pause", () => {
  musicPlay.textContent = "▶";
  musicPlay.setAttribute("aria-label", "Play music");
  updatePlaylistState();
});
music.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(music.duration);
});
music.addEventListener("timeupdate", () => {
  if (music.duration) musicProgress.value = (music.currentTime / music.duration) * 100;
  currentTime.textContent = formatTime(music.currentTime);
});
music.addEventListener("ended", () => {
  if (songs.length > 1) selectSong(currentSong + 1, true);
  else {
    music.currentTime = 0;
    musicProgress.value = 0;
  }
});
musicProgress.addEventListener("input", () => {
  if (music.duration) music.currentTime = (musicProgress.value / 100) * music.duration;
});
musicVolume.addEventListener("input", () => {
  music.volume = Number(musicVolume.value);
});

music.volume = Number(musicVolume.value);
musicPrev.disabled = songs.length < 2;
musicNext.disabled = songs.length < 2;

showAddSong.addEventListener("click", () => {
  addSongForm.hidden = false;
  showAddSong.hidden = true;
  document.querySelector("#song-title").focus();
});

cancelAddSong.addEventListener("click", () => {
  addSongForm.hidden = true;
  showAddSong.hidden = false;
  addSongForm.reset();
});

addSongForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = document.querySelector("#song-file").files[0];
  if (!file) return;

  const submitButton = addSongForm.querySelector('[type="submit"]');
  submitButton.disabled = true;
  const songDetails = {
    title: document.querySelector("#song-title").value.trim(),
    artist: document.querySelector("#song-artist").value.trim(),
    message: document.querySelector("#song-message").value.trim()
  };

  try {
    let newSong;
    if (supabaseClient) {
      const data = await saveRemoteMedia(file, "songs", {
        type: "song",
        title: songDetails.title,
        artist: songDetails.artist,
        message: songDetails.message
      });

      newSong = {
        id: data.id,
        title: data.title,
        artist: data.artist,
        message: data.message,
        source: data.public_url,
        storagePath: data.storage_path,
        isRemote: true
      };
    } else {
      newSong = {
        ...songDetails,
        source: URL.createObjectURL(file)
      };
      alert("Supabase is unavailable. This song was added for this visit only.");
    }

    songs.push(newSong);
    addSongForm.hidden = true;
    showAddSong.hidden = false;
    addSongForm.reset();
    renderPlaylist();
    musicPlay.disabled = false;
    musicPrev.disabled = false;
    musicNext.disabled = false;
    selectSong(songs.length - 1, true);
  } catch (error) {
    console.error("Could not save song", error);
    alert("The song could not be saved to Supabase. Please try again.");
  } finally {
    submitButton.disabled = false;
  }
});

async function uploadToSupabase(file, folder) {
  const extension = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "bin";
  const safeExtension = extension.replace(/[^a-z0-9]/g, "") || "bin";
  const uniqueName =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const path = `${folder}/${uniqueName}.${safeExtension}`;
  const { error } = await supabaseClient.storage
    .from(SUPABASE_BUCKET)
    .upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw error;

  const { data } = supabaseClient.storage.from(SUPABASE_BUCKET).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

async function saveRemoteMedia(file, folder, metadata) {
  const upload = await uploadToSupabase(file, folder);
  try {
    const { data, error } = await supabaseClient
      .from(SUPABASE_TABLE)
      .insert({
        ...metadata,
        storage_path: upload.path,
        public_url: upload.url
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  } catch (error) {
    const { error: cleanupError } = await supabaseClient.storage
      .from(SUPABASE_BUCKET)
      .remove([upload.path]);
    if (cleanupError) console.error("Could not clean up failed upload", cleanupError);
    throw error;
  }
}

async function deleteRemoteMedia(item) {
  const { error } = await supabaseClient
    .from(SUPABASE_TABLE)
    .delete()
    .eq("id", item.id);
  if (error) throw error;

  if (item.storagePath) {
    const { error: storageError } = await supabaseClient.storage
      .from(SUPABASE_BUCKET)
      .remove([item.storagePath]);
    if (storageError) throw storageError;
  }
}

async function initializeSupabaseMedia() {
  if (!supabaseClient) return;

  try {
    const { data, error } = await supabaseClient
      .from(SUPABASE_TABLE)
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;

    const remotePhotos = data
      .filter((item) => item.type === "photo")
      .map((item) => ({
        id: item.id,
        src: item.public_url,
        caption: item.caption,
        date: item.date,
        storagePath: item.storage_path,
        isRemote: true
      }));
    const remoteSongs = data
      .filter((item) => item.type === "song")
      .map((item) => ({
        id: item.id,
        title: item.title,
        artist: item.artist,
        message: item.message,
        source: item.public_url,
        storagePath: item.storage_path,
        isRemote: true
      }));

    if (remotePhotos.length) photos = remotePhotos;
    if (remoteSongs.length) songs = remoteSongs;
    renderPhotos();
    renderPlaylist();
    selectSong(0);
  } catch (error) {
    console.error("Could not load Supabase media", error);
    alert("Supabase media could not be loaded. Check the database setup and try refreshing.");
  }
}

renderPlaylist();
selectSong(0);
initializeSupabaseMedia();

// Very gentle parallax for the cinematic background.
let scrollTicking = false;
window.addEventListener("scroll", () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(() => {
    document.documentElement.style.setProperty("--ambient-y", `${window.scrollY * -.018}px`);
    scrollTicking = false;
  });
}, { passive: true });

function formatDate(date) {
  if (!date) return "A moment to remember";
  return new Date(`${date}T00:00`).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}

function escapeHTML(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

renderLetters();
renderPhotos();
