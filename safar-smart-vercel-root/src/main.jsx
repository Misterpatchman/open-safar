import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Home, Search, MapPin, Bot, User, Star, Heart, Share2, Navigation, Bell, Shield, Languages, Hotel, Utensils, Palmtree, Landmark, Car } from 'lucide-react';
import { places, categories } from './data/places';
import './styles.css';

function App() {
  const [started, setStarted] = useState(false);
  const [tab, setTab] = useState('home');
  const [selectedPlace, setSelectedPlace] = useState(places[0]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tous');
  const [favorites, setFavorites] = useState([]);
  const [messages, setMessages] = useState([{ from: 'bot', text: 'Bonjour ! Je suis votre assistant Safar Smart. Comment puis-je vous aider ?' }]);

  const filteredPlaces = useMemo(() => places.filter((place) => {
    const q = query.toLowerCase();
    const matchQuery = place.name.toLowerCase().includes(q) || place.location.toLowerCase().includes(q) || place.category.toLowerCase().includes(q);
    const matchCategory = category === 'Tous' || place.category === category;
    return matchQuery && matchCategory;
  }), [query, category]);

  const openPlace = (place) => { setSelectedPlace(place); setTab('details'); };
  const toggleFavorite = (id) => setFavorites((cur) => cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  const askAssistant = (question) => {
    const answer = question.includes('restaurant')
      ? 'Je vous recommande de consulter les restaurants proches et de vérifier les avis avant de vous déplacer.'
      : question.includes('Sidi')
      ? 'Pour aller à Sidi Bou Saïd, vous pouvez utiliser un taxi, inDrive ou le train TGM depuis Tunis Marine.'
      : 'À Tunis, vous pouvez visiter Sidi Bou Saïd, Carthage, la Médina de Tunis et profiter des cafés traditionnels.';
    setMessages((cur) => [...cur, { from: 'user', text: question }, { from: 'bot', text: answer }]);
  };

  if (!started) return <WelcomeScreen onStart={() => setStarted(true)} />;
  return <div className="app-shell"><main className="phone">
    {tab === 'home' && <HomeScreen query={query} setQuery={setQuery} places={filteredPlaces} openPlace={openPlace} setTab={setTab} />}
    {tab === 'explore' && <ExploreScreen query={query} setQuery={setQuery} category={category} setCategory={setCategory} places={filteredPlaces} openPlace={openPlace} />}
    {tab === 'details' && <PlaceDetails place={selectedPlace} favorites={favorites} toggleFavorite={toggleFavorite} />}
    {tab === 'assistant' && <AssistantScreen messages={messages} askAssistant={askAssistant} />}
    {tab === 'profile' && <ProfileScreen favoritesCount={favorites.length} />}
    <BottomNav tab={tab} setTab={setTab} />
  </main></div>;
}

function WelcomeScreen({ onStart }) { return <div className="welcome"><div className="welcome-overlay"><div className="brand-badge"><Navigation size={30}/></div><h1>Safar Smart</h1><p>Explore Tunisia Smartly</p><button onClick={onStart}>Commencer</button></div></div>; }
function HomeScreen({ query, setQuery, places, openPlace, setTab }) {
  const shortcuts = [{label:'Monuments',icon:<Landmark size={20}/>},{label:'Restaurants',icon:<Utensils size={20}/>},{label:'Hôtels',icon:<Hotel size={20}/>},{label:'Transport',icon:<Car size={20}/>},{label:'Plages',icon:<Palmtree size={20}/>}];
  return <section className="screen"><header className="topbar"><div><span>Bonjour, Emma 👋</span><h2>Où allons-nous aujourd’hui ?</h2></div><Bell size={22}/></header><SearchBox value={query} onChange={setQuery}/><div className="shortcut-grid">{shortcuts.map((item)=><button key={item.label} onClick={()=>setTab('explore')}>{item.icon}<span>{item.label}</span></button>)}</div><div className="smart-card"><div><strong>Suggestion intelligente</strong><p>Sidi Bou Saïd est très recommandé aujourd’hui selon votre profil.</p></div><button onClick={()=>openPlace(places[0])}>Voir</button></div><SectionTitle title="Recommandé pour vous" action="Voir tout"/><div className="horizontal-list">{places.slice(0,4).map((place)=><PlaceCard key={place.id} place={place} onClick={()=>openPlace(place)}/>)}</div></section>;
}
function ExploreScreen({ query, setQuery, category, setCategory, places, openPlace }) { return <section className="screen"><header className="simple-header"><h2>Explorer</h2><p>Trouvez les meilleurs lieux à découvrir en Tunisie.</p></header><SearchBox value={query} onChange={setQuery}/><div className="chips">{categories.map((cat)=><button key={cat} className={category===cat?'active':''} onClick={()=>setCategory(cat)}>{cat}</button>)}</div><div className="place-list">{places.map((place)=><WidePlaceCard key={place.id} place={place} onClick={()=>openPlace(place)}/>)}</div></section>; }
function PlaceDetails({ place, favorites, toggleFavorite }) { const isFav = favorites.includes(place.id); return <section className="screen details"><img src={place.image} alt={place.name} className="hero-img"/><div className="details-card"><div className="details-title"><div><h2>{place.name}</h2><p><MapPin size={15}/> {place.location}</p></div><button className={isFav?'round active':'round'} onClick={()=>toggleFavorite(place.id)}><Heart size={20}/></button></div><div className="info-row"><span><Star size={16}/> {place.rating}</span><span>{place.distance}</span><span>Ouvert</span></div><h3>À propos</h3><p>{place.description}</p><h3>Services disponibles</h3><div className="service-row"><span>Itinéraire</span><span>Transport</span><span>Partager</span></div><div className="button-row"><button className="secondary"><Share2 size={18}/> Partager</button><button className="primary"><Navigation size={18}/> Itinéraire</button></div></div></section>; }
function AssistantScreen({ messages, askAssistant }) { const suggestions = ['Que visiter à Tunis ?','Quel restaurant proche ?','Comment aller à Sidi Bou Saïd ?']; return <section className="screen assistant"><header className="simple-header center"><div className="bot-icon"><Bot size={44}/></div><h2>Assistant Intelligent</h2><p>Posez une question et obtenez une réponse rapide.</p></header><div className="chat-box">{messages.map((m,i)=><div key={i} className={m.from==='bot'?'msg bot':'msg user'}>{m.text}</div>)}</div><div className="suggestions">{suggestions.map((q)=><button key={q} onClick={()=>askAssistant(q)}>{q}</button>)}</div></section>; }
function ProfileScreen({ favoritesCount }) { return <section className="screen"><header className="simple-header center"><div className="avatar">ER</div><h2>Emma Rodriguez</h2><p>Touriste en Tunisie</p></header><div className="profile-card"><ProfileItem icon={<Languages size={19}/>} label="Langue" value="Français"/><ProfileItem icon={<Heart size={19}/>} label="Favoris" value={`${favoritesCount} lieu(x)`}/><ProfileItem icon={<Shield size={19}/>} label="Sécurité" value="Activée"/><ProfileItem icon={<Bell size={19}/>} label="Notifications" value="Activées"/></div></section>; }
function SearchBox({ value, onChange }) { return <label className="search-box"><Search size={19}/><input value={value} onChange={(e)=>onChange(e.target.value)} placeholder="Rechercher un lieu, restaurant ou activité"/></label>; }
function PlaceCard({ place, onClick }) { return <button className="place-card" onClick={onClick}><img src={place.image} alt={place.name}/><div><strong>{place.name}</strong><span><MapPin size={13}/> {place.location}</span><small><Star size={13}/> {place.rating}</small></div></button>; }
function WidePlaceCard({ place, onClick }) { return <button className="wide-card" onClick={onClick}><img src={place.image} alt={place.name}/><div><strong>{place.name}</strong><span>{place.description}</span><small><Star size={13}/> {place.rating} • {place.category}</small></div></button>; }
function SectionTitle({ title, action }) { return <div className="section-title"><h3>{title}</h3><button>{action}</button></div>; }
function ProfileItem({ icon, label, value }) { return <div className="profile-item"><div>{icon}<span>{label}</span></div><strong>{value}</strong></div>; }
function BottomNav({ tab, setTab }) { const items = [{id:'home',label:'Accueil',icon:<Home size={21}/>},{id:'explore',label:'Explorer',icon:<Search size={21}/>},{id:'assistant',label:'Assistant',icon:<Bot size={21}/>},{id:'profile',label:'Profil',icon:<User size={21}/>}]; return <nav className="bottom-nav">{items.map((item)=><button key={item.id} className={tab===item.id?'active':''} onClick={()=>setTab(item.id)}>{item.icon}<span>{item.label}</span></button>)}</nav>; }

createRoot(document.getElementById('root')).render(<App />);
