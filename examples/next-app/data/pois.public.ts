export type Poi = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: "primary" | "secondary" | "danger";
};

export const PUBLIC_POIS: Poi[] = [
  { id: "PAR", name: "Paris", lat: 48.8566, lng: 2.3522, category: "primary" },
  { id: "LYO", name: "Lyon", lat: 45.764, lng: 4.8357, category: "primary" },
  { id: "MRS", name: "Marseille", lat: 43.2965, lng: 5.3698, category: "primary" },
  { id: "TLS", name: "Toulouse", lat: 43.6047, lng: 1.4442, category: "primary" },
  { id: "BDX", name: "Bordeaux", lat: 44.8378, lng: -0.5792, category: "secondary" },
  { id: "NAN", name: "Nantes", lat: 47.2184, lng: -1.5536, category: "secondary" },
  { id: "STR", name: "Strasbourg", lat: 48.5734, lng: 7.7521, category: "secondary" },
  { id: "LIL", name: "Lille", lat: 50.6292, lng: 3.0573, category: "secondary" },
  { id: "NIC", name: "Nice", lat: 43.7102, lng: 7.262, category: "primary" },
  { id: "RNS", name: "Rennes", lat: 48.1173, lng: -1.6778, category: "secondary" },
  { id: "MTP", name: "Montpellier", lat: 43.6119, lng: 3.8772, category: "primary" },
  { id: "GRE", name: "Grenoble", lat: 45.1885, lng: 5.7245, category: "danger" },
  { id: "DIJ", name: "Dijon", lat: 47.322, lng: 5.0415, category: "danger" },
  { id: "ANG", name: "Angers", lat: 47.4784, lng: -0.5632, category: "secondary" },
  { id: "CLF", name: "Clermont-Ferrand", lat: 45.7797, lng: 3.0863, category: "danger" },
];
