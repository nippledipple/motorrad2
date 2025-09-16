export interface MotorcycleModel {
  name: string;
  category: 'sportler' | 'tourer' | 'naked' | 'enduro_gs' | 'cruiser' | '125';
  displacement?: number;
  year?: string;
}

export interface Manufacturer {
  name: string;
  models: MotorcycleModel[];
}

export const MOTORCYCLE_DATABASE: Manufacturer[] = [
  {
    name: "Kawasaki",
    models: [
      { name: "Ninja 300", category: "sportler", displacement: 296 },
      { name: "Ninja 400", category: "sportler", displacement: 399 },
      { name: "Ninja 650", category: "sportler", displacement: 649 },
      { name: "Ninja ZX-6R", category: "sportler", displacement: 636 },
      { name: "Ninja ZX-10R", category: "sportler", displacement: 998 },
      { name: "Ninja H2", category: "sportler", displacement: 998 },
      { name: "Z125 Pro", category: "125", displacement: 125 },
      { name: "Z300", category: "naked", displacement: 296 },
      { name: "Z400", category: "naked", displacement: 399 },
      { name: "Z650", category: "naked", displacement: 649 },
      { name: "Z900", category: "naked", displacement: 948 },
      { name: "Z1000", category: "naked", displacement: 1043 },
      { name: "Versys 300", category: "enduro_gs", displacement: 296 },
      { name: "Versys 650", category: "enduro_gs", displacement: 649 },
      { name: "Versys 1000", category: "enduro_gs", displacement: 1043 },
      { name: "KLR 650", category: "enduro_gs", displacement: 651 },
      { name: "Vulcan S", category: "cruiser", displacement: 649 },
      { name: "Vulcan 900", category: "cruiser", displacement: 903 },
      { name: "Concours 14", category: "tourer", displacement: 1352 },
    ]
  },
  {
    name: "Yamaha",
    models: [
      { name: "YZF-R125", category: "125", displacement: 125 },
      { name: "YZF-R3", category: "sportler", displacement: 321 },
      { name: "YZF-R6", category: "sportler", displacement: 599 },
      { name: "YZF-R1", category: "sportler", displacement: 998 },
      { name: "YZF-R1M", category: "sportler", displacement: 998 },
      { name: "MT-125", category: "125", displacement: 125 },
      { name: "MT-03", category: "naked", displacement: 321 },
      { name: "MT-07", category: "naked", displacement: 689 },
      { name: "MT-09", category: "naked", displacement: 847 },
      { name: "MT-10", category: "naked", displacement: 998 },
      { name: "Tracer 700", category: "tourer", displacement: 689 },
      { name: "Tracer 900", category: "tourer", displacement: 847 },
      { name: "Ténéré 700", category: "enduro_gs", displacement: 689 },
      { name: "WR250R", category: "enduro_gs", displacement: 250 },
      { name: "XV950", category: "cruiser", displacement: 942 },
      { name: "Star Bolt", category: "cruiser", displacement: 942 },
      { name: "FJR1300", category: "tourer", displacement: 1298 },
    ]
  },
  {
    name: "Honda",
    models: [
      { name: "CBR125R", category: "125", displacement: 125 },
      { name: "CBR300R", category: "sportler", displacement: 286 },
      { name: "CBR500R", category: "sportler", displacement: 471 },
      { name: "CBR600RR", category: "sportler", displacement: 599 },
      { name: "CBR1000RR", category: "sportler", displacement: 999 },
      { name: "CBR1000RR-R", category: "sportler", displacement: 999 },
      { name: "CB125R", category: "125", displacement: 125 },
      { name: "CB300R", category: "naked", displacement: 286 },
      { name: "CB500F", category: "naked", displacement: 471 },
      { name: "CB650R", category: "naked", displacement: 649 },
      { name: "CB1000R", category: "naked", displacement: 998 },
      { name: "CB500X", category: "enduro_gs", displacement: 471 },
      { name: "CRF1100L Africa Twin", category: "enduro_gs", displacement: 1084 },
      { name: "CRF300L", category: "enduro_gs", displacement: 286 },
      { name: "Rebel 300", category: "cruiser", displacement: 286 },
      { name: "Rebel 500", category: "cruiser", displacement: 471 },
      { name: "Shadow 750", category: "cruiser", displacement: 745 },
      { name: "Gold Wing", category: "tourer", displacement: 1833 },
      { name: "ST1300", category: "tourer", displacement: 1261 },
    ]
  },
  {
    name: "Suzuki",
    models: [
      { name: "GSX-R125", category: "125", displacement: 125 },
      { name: "GSX250R", category: "sportler", displacement: 248 },
      { name: "GSX-R600", category: "sportler", displacement: 599 },
      { name: "GSX-R750", category: "sportler", displacement: 750 },
      { name: "GSX-R1000", category: "sportler", displacement: 999 },
      { name: "Hayabusa", category: "sportler", displacement: 1340 },
      { name: "GSX-S125", category: "125", displacement: 125 },
      { name: "GSX-S750", category: "naked", displacement: 749 },
      { name: "GSX-S1000", category: "naked", displacement: 999 },
      { name: "SV650", category: "naked", displacement: 645 },
      { name: "V-Strom 250", category: "enduro_gs", displacement: 248 },
      { name: "V-Strom 650", category: "enduro_gs", displacement: 645 },
      { name: "V-Strom 1050", category: "enduro_gs", displacement: 1037 },
      { name: "Boulevard M109R", category: "cruiser", displacement: 1783 },
      { name: "Boulevard C50", category: "cruiser", displacement: 805 },
      { name: "Burgman 650", category: "tourer", displacement: 638 },
    ]
  },
  {
    name: "BMW",
    models: [
      { name: "G 310 R", category: "naked", displacement: 313 },
      { name: "G 310 GS", category: "enduro_gs", displacement: 313 },
      { name: "S 1000 RR", category: "sportler", displacement: 999 },
      { name: "S 1000 R", category: "naked", displacement: 999 },
      { name: "S 1000 XR", category: "tourer", displacement: 999 },
      { name: "F 750 GS", category: "enduro_gs", displacement: 853 },
      { name: "F 850 GS", category: "enduro_gs", displacement: 853 },
      { name: "R 1250 GS", category: "enduro_gs", displacement: 1254 },
      { name: "R 1250 RT", category: "tourer", displacement: 1254 },
      { name: "K 1600 GT", category: "tourer", displacement: 1649 },
      { name: "K 1600 GTL", category: "tourer", displacement: 1649 },
      { name: "R nineT", category: "naked", displacement: 1170 },
      { name: "R 18", category: "cruiser", displacement: 1802 },
    ]
  },
  {
    name: "Ducati",
    models: [
      { name: "Panigale V2", category: "sportler", displacement: 955 },
      { name: "Panigale V4", category: "sportler", displacement: 1103 },
      { name: "Panigale V4 S", category: "sportler", displacement: 1103 },
      { name: "SuperSport 950", category: "sportler", displacement: 937 },
      { name: "Monster 797", category: "naked", displacement: 803 },
      { name: "Monster 821", category: "naked", displacement: 821 },
      { name: "Monster 1200", category: "naked", displacement: 1198 },
      { name: "Streetfighter V2", category: "naked", displacement: 955 },
      { name: "Streetfighter V4", category: "naked", displacement: 1103 },
      { name: "Multistrada 950", category: "enduro_gs", displacement: 937 },
      { name: "Multistrada V2", category: "enduro_gs", displacement: 955 },
      { name: "Multistrada V4", category: "enduro_gs", displacement: 1158 },
      { name: "Diavel 1260", category: "cruiser", displacement: 1262 },
      { name: "XDiavel", category: "cruiser", displacement: 1262 },
    ]
  },
  {
    name: "KTM",
    models: [
      { name: "RC 125", category: "125", displacement: 125 },
      { name: "RC 200", category: "sportler", displacement: 199 },
      { name: "RC 390", category: "sportler", displacement: 373 },
      { name: "Duke 125", category: "125", displacement: 125 },
      { name: "Duke 200", category: "naked", displacement: 199 },
      { name: "Duke 390", category: "naked", displacement: 373 },
      { name: "Duke 690", category: "naked", displacement: 693 },
      { name: "Duke 790", category: "naked", displacement: 799 },
      { name: "Duke 890", category: "naked", displacement: 889 },
      { name: "Duke 1290", category: "naked", displacement: 1301 },
      { name: "390 Adventure", category: "enduro_gs", displacement: 373 },
      { name: "790 Adventure", category: "enduro_gs", displacement: 799 },
      { name: "890 Adventure", category: "enduro_gs", displacement: 889 },
      { name: "1290 Super Adventure", category: "enduro_gs", displacement: 1301 },
    ]
  },
  {
    name: "Triumph",
    models: [
      { name: "Street Triple 765", category: "naked", displacement: 765 },
      { name: "Speed Triple 1200", category: "naked", displacement: 1160 },
      { name: "Daytona 675", category: "sportler", displacement: 675 },
      { name: "Tiger 800", category: "enduro_gs", displacement: 800 },
      { name: "Tiger 900", category: "enduro_gs", displacement: 888 },
      { name: "Tiger 1200", category: "enduro_gs", displacement: 1215 },
      { name: "Bonneville T100", category: "naked", displacement: 900 },
      { name: "Bonneville T120", category: "naked", displacement: 1200 },
      { name: "Rocket 3", category: "cruiser", displacement: 2458 },
      { name: "Thunderbird", category: "cruiser", displacement: 1699 },
    ]
  },
  {
    name: "Aprilia",
    models: [
      { name: "RS 125", category: "125", displacement: 125 },
      { name: "RS 660", category: "sportler", displacement: 659 },
      { name: "RSV4 1100", category: "sportler", displacement: 1077 },
      { name: "Tuono 660", category: "naked", displacement: 659 },
      { name: "Tuono V4 1100", category: "naked", displacement: 1077 },
      { name: "Shiver 900", category: "naked", displacement: 896 },
    ]
  },
  {
    name: "Harley-Davidson",
    models: [
      { name: "Street 500", category: "cruiser", displacement: 494 },
      { name: "Street 750", category: "cruiser", displacement: 749 },
      { name: "Iron 883", category: "cruiser", displacement: 883 },
      { name: "Iron 1200", category: "cruiser", displacement: 1202 },
      { name: "Forty-Eight", category: "cruiser", displacement: 1202 },
      { name: "Fat Boy", category: "cruiser", displacement: 1868 },
      { name: "Road King", category: "cruiser", displacement: 1868 },
      { name: "Street Glide", category: "tourer", displacement: 1868 },
      { name: "Electra Glide", category: "tourer", displacement: 1868 },
      { name: "Road Glide", category: "tourer", displacement: 1868 },
    ]
  },
  {
    name: "Indian",
    models: [
      { name: "Scout", category: "cruiser", displacement: 1133 },
      { name: "Scout Bobber", category: "cruiser", displacement: 1133 },
      { name: "Chief", category: "cruiser", displacement: 1890 },
      { name: "Chieftain", category: "tourer", displacement: 1890 },
      { name: "Roadmaster", category: "tourer", displacement: 1890 },
    ]
  },
  {
    name: "Moto Guzzi",
    models: [
      { name: "V7 III", category: "naked", displacement: 744 },
      { name: "V85 TT", category: "enduro_gs", displacement: 853 },
      { name: "California 1400", category: "cruiser", displacement: 1380 },
      { name: "Audace", category: "cruiser", displacement: 1380 },
    ]
  },
  {
    name: "Royal Enfield",
    models: [
      { name: "Classic 350", category: "naked", displacement: 349 },
      { name: "Classic 500", category: "naked", displacement: 499 },
      { name: "Bullet 350", category: "naked", displacement: 346 },
      { name: "Himalayan", category: "enduro_gs", displacement: 411 },
      { name: "Continental GT 650", category: "naked", displacement: 648 },
      { name: "Interceptor 650", category: "naked", displacement: 648 },
    ]
  },
  {
    name: "Husqvarna",
    models: [
      { name: "Vitpilen 125", category: "125", displacement: 125 },
      { name: "Vitpilen 401", category: "naked", displacement: 373 },
      { name: "Svartpilen 401", category: "naked", displacement: 373 },
      { name: "Norden 901", category: "enduro_gs", displacement: 889 },
    ]
  },
  {
    name: "MV Agusta",
    models: [
      { name: "F3 675", category: "sportler", displacement: 675 },
      { name: "F3 800", category: "sportler", displacement: 798 },
      { name: "F4", category: "sportler", displacement: 998 },
      { name: "Brutale 675", category: "naked", displacement: 675 },
      { name: "Brutale 800", category: "naked", displacement: 798 },
      { name: "Brutale 1000", category: "naked", displacement: 998 },
      { name: "Dragster 800", category: "naked", displacement: 798 },
    ]
  },
  {
    name: "Benelli",
    models: [
      { name: "TNT 125", category: "125", displacement: 125 },
      { name: "302R", category: "sportler", displacement: 300 },
      { name: "TNT 300", category: "naked", displacement: 300 },
      { name: "TNT 600", category: "naked", displacement: 600 },
      { name: "TRK 502", category: "enduro_gs", displacement: 500 },
    ]
  },
  {
    name: "CFMoto",
    models: [
      { name: "300NK", category: "naked", displacement: 292 },
      { name: "400NK", category: "naked", displacement: 400 },
      { name: "650NK", category: "naked", displacement: 649 },
      { name: "300SR", category: "sportler", displacement: 292 },
      { name: "650MT", category: "enduro_gs", displacement: 649 },
    ]
  },
  {
    name: "Kymco",
    models: [
      { name: "K-Pipe 125", category: "125", displacement: 125 },
      { name: "Quannon 125", category: "125", displacement: 125 },
      { name: "AK 550", category: "tourer", displacement: 550 },
    ]
  },
  {
    name: "Zontes",
    models: [
      { name: "125 U", category: "125", displacement: 125 },
      { name: "310 R", category: "naked", displacement: 312 },
      { name: "310 T", category: "tourer", displacement: 312 },
      { name: "310 X", category: "enduro_gs", displacement: 312 },
    ]
  },
  {
    name: "Voge",
    models: [
      { name: "125AC", category: "125", displacement: 125 },
      { name: "300AC", category: "naked", displacement: 298 },
      { name: "300R", category: "sportler", displacement: 298 },
      { name: "500AC", category: "naked", displacement: 471 },
      { name: "500DS", category: "enduro_gs", displacement: 471 },
    ]
  }
];

export const getAllManufacturers = (): string[] => {
  return MOTORCYCLE_DATABASE.map(manufacturer => manufacturer.name).sort();
};

export const getModelsByManufacturer = (manufacturerName: string): MotorcycleModel[] => {
  const manufacturer = MOTORCYCLE_DATABASE.find(m => m.name === manufacturerName);
  return manufacturer ? manufacturer.models.sort((a, b) => a.name.localeCompare(b.name)) : [];
};

export const searchMotorcycles = (query: string): { manufacturer: string; model: MotorcycleModel }[] => {
  const results: { manufacturer: string; model: MotorcycleModel }[] = [];
  const lowerQuery = query.toLowerCase();
  
  MOTORCYCLE_DATABASE.forEach(manufacturer => {
    manufacturer.models.forEach(model => {
      if (
        manufacturer.name.toLowerCase().includes(lowerQuery) ||
        model.name.toLowerCase().includes(lowerQuery)
      ) {
        results.push({ manufacturer: manufacturer.name, model });
      }
    });
  });
  
  return results.sort((a, b) => {
    // Prioritize exact matches
    const aExact = a.model.name.toLowerCase() === lowerQuery;
    const bExact = b.model.name.toLowerCase() === lowerQuery;
    if (aExact && !bExact) return -1;
    if (!aExact && bExact) return 1;
    
    // Then sort by manufacturer and model name
    const manufacturerCompare = a.manufacturer.localeCompare(b.manufacturer);
    if (manufacturerCompare !== 0) return manufacturerCompare;
    return a.model.name.localeCompare(b.model.name);
  });
};

export const getCategoryLabel = (category: string): string => {
  const labels: Record<string, string> = {
    sportler: "Sportler",
    tourer: "Tourer", 
    naked: "Naked",
    enduro_gs: "Enduro/GS",
    cruiser: "Cruiser",
    "125": "125er"
  };
  return labels[category] || category;
};

export const getManufacturerCount = (): number => {
  return MOTORCYCLE_DATABASE.length;
};

export const getTotalModelCount = (): number => {
  return MOTORCYCLE_DATABASE.reduce((total, manufacturer) => total + manufacturer.models.length, 0);
};