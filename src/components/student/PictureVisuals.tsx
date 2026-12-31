import React from 'react';

export interface PictureVisualMeta {
  key: string;
  label: string;
  bg: string;
  border: string;
  emojiOrSvg: React.ReactNode;
}

function SvgWrap({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const KEY_SYNONYMS: Array<[RegExp, string]> = [
  [/\bhands?\b|\bclap\b|ಕೈ|ಚಪ್ಪಾಳೆ|ತೊಳೆ/i, 'hands'],
  [/\blegs?\b|\bwalk\b|\bfeet\b|\bfoot\b|ಕಾಲು|ನಡೆ/i, 'legs'],
  [/\beyes?\b|\bsee\b|\blook\b|ಕಣ್ಣು|ನೋಡು/i, 'eyes'],
  [/\bears?\b|\bhear\b|\blisten\b|ಕಿವಿ|ಕೇಳು/i, 'ears'],
  [/\bnose\b|\bsmell\b|ಮೂಗು|ವಾಸನೆ/i, 'nose'],
  [/\bmouth\b|\bsmile\b|\btalk\b|\beat\b|ಬಾಯಿ|ತಿನ್ನು|ನಗು/i, 'mouth'],
  [/\bhead\b|\bhair\b|\btap\b|ತಲೆ|ಕೂದಲು/i, 'head'],
  [/\bknees?\b|\bbend\b|ಮೊಣಕಾಲು/i, 'knee'],
  [/\bsoap\b|\blather\b|\bbubbles?\b|ಸೋಪು|ಸಾಬೂನು|ನೊರೆ/i, 'soap'],
  [/\bwater\b|\bwash\b|\brinse\b|\bturn\b|ನೀರು|ತೊಳೆಯ|ಹೊಳೆ/i, 'water'],
  [/\btowel\b|\bdry\b|ಟವೆಲ್|ಒರೆಸು/i, 'towel'],
  [/\bapple\b|ಸೇಬು/i, 'apple'],
  [/\bball\b|ಚೆಂಡು/i, 'ball'],
  [/\bcat\b|ಬೆಕ್ಕು/i, 'cat'],
  [/\bdog\b|\bpuppy\b|ನಾಯಿ/i, 'dog'],
  [/\begg\b|\bnest\b|ಮೊಟ್ಟೆ|ಗೂಡು/i, 'egg'],
  [/\bfrog\b|ಕಪ್ಪೆ/i, 'frog'],
  [/\bmorning\b|\bsunrise\b|\bsun\b|ಸೂರ್ಯ|ಬೆಳಗು|ಮುಂಜಾನೆ|ಬಿಸಿಲು/i, 'morning'],
  [/\bafternoon\b|\bmidday\b|ಮಧ್ಯಾಹ್ನ/i, 'afternoon'],
  [/\bevening\b|\bsunset\b|ಸಂಜೆ/i, 'evening'],
  [/\bnight\b|\bmoon\b|\bsleep\b|\bbed\b|ಚಂದ್ರ|ಚಂದಿರ|ರಾತ್ರಿ|ತಿಂಗಳು/i, 'night'],
  [/\bnamaste\b|\bgreet(?:ings?|ing)?\b|\bhello\b|ನಮಸ್ಕಾರ|ವಂದನೆ|ಪ್ರಾರ್ಥನೆ/i, 'namaste'],
  [/\bplease\b|\bgift\b|\bshare\b|ದಯವಿಟ್ಟು|ಉಡುಗೊರೆ|ಸಹಕಾರ/i, 'please'],
  [/\bthank\b|\bthanks\b|ಧನ್ಯವಾದ/i, 'thankyou'],
  [/\bsorry\b|ಕ್ಷಮಿಸಿ/i, 'sorry'],
  [/\bhop\b|\bjump\b|\bskip\b|\brun\b|ಜಿಗಿ|ಹಾರು|ಓಡು/i, 'hop'],
  [/\bmonkey\b|ಕೋತಿ|ಮಂಗ/i, 'monkey'],
  [/\btree\b|ಮರ|ಗಿಡ|ಬೇವು|ಹಸಿರು/i, 'tree'],
  [/\bduck\b|\bpond\b|ಬಾತುಕೋಳಿ|ಕೆರೆ/i, 'duck'],
  [/\bbird\b|\bsky\b|\bparrot\b|\bcrow\b|ಹಕ್ಕಿ|ಪಕ್ಷಿ|ಗಿಳಿ|ಕಾಗೆ|ಆಕಾಶ/i, 'bird'],
  [/\bmilk\b|ಹಾಲು/i, 'milk'],
  [/\bcow\b|ಹಸು|ದನ/i, 'cow'],
  [/\bfan\b|ಫ್ಯಾನ್|ಬೀಸಣಿಗೆ/i, 'fan'],
  [/\bfingers?\b|ಬೆರಳು/i, 'finger'],
  [/\bmug\b|\bcup\b|ಮಗ್|ಕಪ್/i, 'mug'],
  [/\bhen\b|\bchicks?\b|ಕೋಳಿ/i, 'hen'],
  [/\bsheep\b|ಕುರಿ/i, 'sheep'],
  [/\bmango\b|ಮಾವು|ಮಾವಿನ/i, 'mango'],
  [/\bbanana\b|ಬಾಳೆ/i, 'banana'],
  [/\bcarrot\b|ಕ್ಯಾರೆಟ್|ಗಜ್ಜರಿ/i, 'carrot'],
  [/\bpeas?\b|ಬಟಾಣಿ/i, 'peas'],
  [/\btomato\b|ಟೊಮೇಟೊ|ಟೊಮೆಟೊ/i, 'tomato'],
  [/\bidli\b|\bdosa\b|\bchapati\b|\bfood\b|\blunch\b|ಊಟ|ಅನ್ನ|ಇಡ್ಲಿ|ದೋಸೆ|ರೊಟ್ಟಿ|ಅಂಗಡಿ|ಹಣ್ಣು/i, 'lunch'],
  [/\brain\b|\bmonsoon\b|\bumbrella\b|ಮಳೆ|ಕೊಡೆ|ಛತ್ರಿ/i, 'umbrella'],
  [/\brainbow\b|\bcolours?\b|ಕಾಮನಬಿಲ್ಲು|ಬಣ್ಣ/i, 'rainbow'],
  [/\bflower\b|\bspring\b|ಹೂವು|ಹೂದೋಟ|ಗುಲಾಬಿ|ಮಲ್ಲಿಗೆ|ಕಮಲ|ದಾಸವಾಳ/i, 'flower'],
  [/\bsummer\b|\bice\b|ಬೇಸಿಗೆ|ರಜೆ|ಬಿಸಿಲು/i, 'summer'],
  [/\bwinter\b|\bsweater\b|\bcold\b|ಚಳಿಗಾಲ|ಚಳಿ|ಸ್ವೆಟರ್/i, 'winter'],
  [/\bcap\b|\bhat\b|ಟೋಪಿ/i, 'cap'],
  [/\bbasket\b|ಬುಟ್ಟಿ/i, 'basket'],
  [/\bbook\b|\bread\b|ಪುಸ್ತಕ|ಓದು|ಅಕ್ಷರ|ಪಾಠ/i, 'book'],
  [/\bpencil\b|\bwrite\b|\bdraw\b|ಪೆನ್ಸಿಲ್|ಬರೆ|ರೇಖೆ|ಗೆರೆ|ಚಿತ್ರ/i, 'pencil'],
  [/\brabbit\b|\bbunny\b|ಮೊಲ/i, 'rabbit'],
  [/\bsquirrel\b|ಅಳಿಲು/i, 'squirrel'],
  [/\bfish\b|\bprawn\b|ಮೀನು|ಸಿಗಡಿ|ಒಣಗ/i, 'fish'],
  [/\bschool\b|\bclass\b|ಶಾಲೆ|ತರಗತಿ/i, 'school'],
  [/\bstar\b|ತಾರೆ|ನಕ್ಷತ್ರ/i, 'star'],
  [/\bmother\b|\bmom\b|ತಾಯಿ|ಅಮ್ಮ/i, 'mother'],
  [/\bteacher\b|\bguru\b|ಗುರು|ಶಿಕ್ಷಕ/i, 'teacher'],
  [/\bdoctor\b|ವೈದ್ಯ|ಡಾಕ್ಟರ್/i, 'doctor'],
  [/\bfarmers?\b|ರೈತ|ಕೃಷಿಕ/i, 'farmer'],
  [/\bsoldier\b|ಯೋಧ|ಸೈನಿಕ/i, 'soldier'],
  [/\bgrain\b|\bragi\b|\bseed\b|ರಾಗಿ|ಕಾಳು|ಧಾನ್ಯ/i, 'grain'],
  [/\bhouse\b|\bhome\b|\bhut\b|ಮನೆ|ಗುಡಿಸಲು/i, 'house'],
  [/\bant\b|ಇರುವೆ/i, 'ant'],
  [/\btongue\b|ನಾಲಿಗೆ/i, 'tongue'],
  [/\bcheek\b|ಕೆನ್ನೆ/i, 'cheek'],
  [/\barm\b|ತೋಳು/i, 'arm'],
  [/\bfoot\b|ಪಾದ/i, 'foot'],
  [/\bskin\b|ಚರ್ಮ/i, 'skin'],
  [/\bbag\b|ಚೀಲ/i, 'bag'],
  [/\bgoat\b|ಮೇಕೆ/i, 'goat'],
  [/\bice\b|ಮಂಜುಗಡ್ಡೆ/i, 'ice'],
  [/\bjug\b|ಜಗ್|ಕೂಜ/i, 'jug'],
  [/\bkite\b|ಗಾಳಿಪಟ/i, 'kite'],
  [/\blion\b|ಸಿಂಹ/i, 'lion'],
  [/\borange\b|ಕಿತ್ತಳೆ/i, 'orange'],
  [/\bparrot\b|ಗಿಳಿ/i, 'parrot'],
  [/\bquilt\b|ರಜಾಯಿ/i, 'quilt'],
  [/\brat\b|ಇಲಿ/i, 'rat'],
  [/\btable\b|ಮೇಜು/i, 'table'],
  [/\bvan\b|ವ್ಯಾನ್/i, 'van'],
  [/\bwell\b|ಬಾವಿ/i, 'well'],
  [/\bx-?ray\b/i, 'xray'],
  [/\byarn\b|ನೂಲು/i, 'yarn'],
  [/\bzebra\b|ಜೀಬ್ರಾ/i, 'zebra'],
  [/\baxe\b|ಕೊಡಲಿ/i, 'axe'],
  [/\bbee\b|ಜೇನುನೊಣ/i, 'bee'],
  [/\bcart\b|ಬಂಡಿ/i, 'cart'],
  [/\bdoor\b|ಬಾಗಿಲು/i, 'door'],
  [/\belephant\b|ಆನೆ/i, 'elephant'],
  [/\bballoon\b|ಬಲೂನ್/i, 'balloon'],
  [/\bclock\b|ಗಡಿಯಾರ/i, 'clock'],
  [/\bdrum\b|ಡೋಲು|ತಮಟೆ|ತಬಲ/i, 'drum'],
  [/\bfather\b|\bdad\b|\bpapa\b|ತಂದೆ|ಅಪ್ಪ/i, 'father'],
  [/\bgrandmother\b|\bgrandma\b|ಅಜ್ಜಿ/i, 'grandmother'],
  [/\bbear\b|ಕರಡಿ/i, 'bear'],
  [/\bcloud\b|ಮೋಡ|ಮುಗಿಲು/i, 'cloud'],
  [/\blamp\b|\bdiya\b|\blight\b|\bbright\b|ದೀಪ|ಬೆಳಕು|ಪ್ರಕಾಶ/i, 'lamp'],
  [/\bspoon\b|ಚಮಚ/i, 'spoon'],
  [/\bmat\b|ಚಾಪೆ/i, 'mat'],
  [/\bsea\b|\bocean\b|\bwave\b|ಕಡಲು|ಸಮುದ್ರ|ಅಲೆ/i, 'sea'],
  [/\btooth\b|\bteeth\b|ಹಲ್ಲು/i, 'tooth'],
  [/\bsugarcane\b|ಕಬ್ಬು/i, 'sugarcane'],
  [/\bsprout\b|\bleaf\b|\bshoot\b|ಚಿಗುರು|ಎಲೆ|ಸಸಿ/i, 'leaf'],
  [/\bcircle\b|\bround\b|ವೃತ್ತ|ಗುಂಡು/i, 'circle'],
  [/\bgarden\b|\byard\b|ತೋಟ|ಹೂದೋಟ/i, 'garden'],
  [/\bwindow\b|ಕಿಟಕಿ/i, 'window'],
  [/\basleep\b|\bsleep\b|\bnap\b|ನಿದ್ದೆ|ಮಲಗು/i, 'sleep'],
  [/\bfarm\b|\bfield\b|ಹೊಲ|ಕೃಷಿ|ತೋಟ/i, 'farm'],
  [/\bvillage\b|ಹಳ್ಳಿ|ಗ್ರಾಮ/i, 'village'],
  [/\bcity\b|\btown\b|ನಗರ|ಪಟ್ಟಣ/i, 'city'],
  [/\bgarland\b|ಮಾಲೆ|ಹಾರ/i, 'garland'],
  [/\bpoem\b|\bpoetry\b|\bverse\b|\bsong\b|ಕವಿತೆ|ಪದ್ಯ|ಹಾಡು/i, 'poem'],
  [/\bclever\b|\bsmart\b|\bidea\b|ಜಾಣ|ಬುದ್ಧಿವಂತ|ಉಪಾಯ/i, 'clever'],
  [/\bhealthy\b|\bstrong\b|ಆರೋಗ್ಯ|ಶಕ್ತಿ|ಬಲ/i, 'healthy'],
  [/\bwool\b|\bsoft\b|ಉಣ್ಣೆ|ಮೃದು/i, 'wool'],
  [/\bviolet\b|\bpurple\b|ನೇರಳೆ/i, 'violet'],
  [/\bsaw\b|ಗರಗಸ/i, 'saw'],
  [/\bchariot\b|ರಥ|ತೇರು/i, 'chariot'],
  [/\bguava\b|ಸೀಬೆ|ಪೇರಲ/i, 'guava'],
  [/\bpapaya\b|ಪರಂಗಿ/i, 'papaya'],
  [/\bfisherman\b|ಬೆಸ್ತ/i, 'fisherman'],
  [/\bpond\b|\blake\b|ಕೆರೆ|ಕೊಳ/i, 'pond'],
  [/\bempty\b|ಖಾಲಿ/i, 'empty'],
  [/\btail\b|ಬಾಲ/i, 'tail'],
  [/\bcalf\b|ಕರು/i, 'cow'],
  [/\bchick\b|ಕೋಳಿಮರಿ/i, 'hen'],
  [/\bcap-?seller\b|ಟೋಪಿ ವ್ಯಾಪಾರಿ/i, 'cap'],
  [/\bcopy\b|\bimitate\b|ಅನುಕರಣೆ/i, 'monkey'],
  [/\bsuma\b|\bgowri\b|\bveena\b|\budaya\b|\basha\b|ಸುಮಾ|ಗೌರಿ|ವೀಣಾ|ಉದಯ|ಆಶಾ|ಮಗು/i, 'child'],
  [/\bspinach\b|\bgreens\b|ದಂಟು|ಸೊಪ್ಪು/i, 'leaf'],
  [/\bsoup\b|\bsaru\b|\brasa\b|ಸಾರು|ರಸಂ/i, 'lunch'],
  [/\blotuses?\b|\blotus\b|ತಾವರೆ/i, 'flower'],
  [/\bbird\b|ಹಕ್ಕಿ/i, 'bird'],
];

export function resolveVisualKey(explicitKey?: string, fallbackText?: string): string | null {
  if (explicitKey && explicitKey.trim()) return explicitKey.trim().toLowerCase();
  if (!fallbackText) return null;
  for (const [rx, key] of KEY_SYNONYMS) {
    if (rx.test(fallbackText)) return key;
  }
  return null;
}

function renderArtwork(key: string): { bg: string; border: string; svg: React.ReactNode } {
  switch (key) {
    case 'hands':
      return {
        bg: '#FFF8E1',
        border: '#FFC93C',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="28" fill="#FFF3CD" />
            <path d="M22 46V24a3 3 0 0 1 6 0v10M28 34V18a3 3 0 0 1 6 0v16M34 34V20a3 3 0 0 1 6 0v14M40 36V25a3 3 0 0 1 6 0v14c0 9-6 14-14 14-7 0-12-4-14-11l-4-8a3 3 0 0 1 5-3l3 5" fill="#FBBF8A" stroke="#8A4B08" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 17l4 3M48 16l-3 4" stroke="#E4572E" strokeWidth="2.5" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'legs':
      return {
        bg: '#EBF8FF',
        border: '#4FC3F7',
        svg: (
          <SvgWrap>
            <rect x="18" y="10" width="28" height="12" rx="4" fill="#1B5FB0" />
            <path d="M21 22v22h-6a4 4 0 0 0 0 8h12a3 3 0 0 0 3-3V22" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2.4" />
            <path d="M35 22v27a3 3 0 0 0 3 3h12a4 4 0 0 0 0-8h-6V22" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2.4" />
            <rect x="12" y="45" width="14" height="7" rx="3.5" fill="#E4572E" />
            <rect x="38" y="45" width="14" height="7" rx="3.5" fill="#E4572E" />
          </SvgWrap>
        ),
      };
    case 'eyes':
      return {
        bg: '#F0FDF4',
        border: '#7BD389',
        svg: (
          <SvgWrap>
            <ellipse cx="21" cy="32" rx="11" ry="8" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="2.4" />
            <circle cx="21" cy="32" r="4.5" fill="#1D2B45" />
            <circle cx="22.5" cy="30.5" r="1.5" fill="#FFFFFF" />
            <ellipse cx="43" cy="32" rx="11" ry="8" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="2.4" />
            <circle cx="43" cy="32" r="4.5" fill="#1D2B45" />
            <circle cx="44.5" cy="30.5" r="1.5" fill="#FFFFFF" />
            <path d="M13 21q8-5 16 0M35 21q8-5 16 0" stroke="#0B3C7D" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'ears':
      return {
        bg: '#FFF5F5',
        border: '#FDA4AF',
        svg: (
          <SvgWrap>
            <path d="M26 14c-8 0-14 7-14 16 0 7 4 14 7 19 3 4 9 3 10-2 1-4-3-6-3-10 0-4 4-6 4-11 0-6-2-12-4-12z" fill="#FBBF8A" stroke="#8A4B08" strokeWidth="2.4" />
            <path d="M22 23c-3 0-5 3-5 7s2 6 4 6" stroke="#8A4B08" strokeWidth="2" strokeLinecap="round" />
            <path d="M40 24c4 3 4 13 0 16M46 19c7 6 7 20 0 26" stroke="#1B5FB0" strokeWidth="2.6" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'nose':
      return {
        bg: '#FFF8E1',
        border: '#FCD34D',
        svg: (
          <SvgWrap>
            <path d="M32 14v22c0 5-7 7-10 3-2-3 0-7 4-8" fill="#FBBF8A" stroke="#8A4B08" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M32 36c0 5 7 7 10 3 2-3 0-7-4-8" fill="#FBBF8A" stroke="#8A4B08" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="27" cy="40" r="2" fill="#8A4B08" />
            <circle cx="37" cy="40" r="2" fill="#8A4B08" />
            <path d="M48 24c3-2 6 0 5 3s-5 4-4 7" stroke="#2E9E4A" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'mouth':
      return {
        bg: '#FFF1F2',
        border: '#FB7185',
        svg: (
          <SvgWrap>
            <path d="M13 28c6 12 32 12 38 0-6-5-14-4-19 0-5-4-13-5-19 0z" fill="#F43F5E" stroke="#881337" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M15 29c6 18 28 18 34 0H15z" fill="#BE123C" stroke="#881337" strokeWidth="2.2" />
            <path d="M21 30h22v5c0 2-22 2-22 0v-5z" fill="#FFFFFF" />
            <path d="M24 41c4 3 12 3 16 0" stroke="#FB7185" strokeWidth="3" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'head':
      return {
        bg: '#EEF4FF',
        border: '#93C5FD',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="35" r="19" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2.4" />
            <path d="M13 33c0-13 9-21 19-21s19 8 19 21c-5-6-12-9-19-9s-14 3-19 9z" fill="#1E293B" />
            <circle cx="25" cy="36" r="2.3" fill="#0B3C7D" />
            <circle cx="39" cy="36" r="2.3" fill="#0B3C7D" />
            <path d="M26 44q6 5 12 0" stroke="#881337" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'knee':
      return {
        bg: '#F4F9FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <path d="M20 12l16 18-10 22" stroke="#FBBF8A" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 12l16 18-10 22" stroke="#0B3C7D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="36" cy="30" r="7" fill="#FFC93C" fillOpacity="0.45" stroke="#D97706" strokeWidth="2.2" strokeDasharray="3 2" />
          </SvgWrap>
        ),
      };
    case 'soap':
      return {
        bg: '#ECFEFF',
        border: '#22D3EE',
        svg: (
          <SvgWrap>
            <rect x="13" y="27" width="38" height="22" rx="10" fill="#F472B6" stroke="#9D174D" strokeWidth="2.4" />
            <rect x="19" y="33" width="26" height="10" rx="5" fill="#FBCFE8" />
            <circle cx="22" cy="17" r="5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <circle cx="35" cy="14" r="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            <circle cx="46" cy="20" r="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'water':
      return {
        bg: '#EFF6FF',
        border: '#38BDF8',
        svg: (
          <SvgWrap>
            <path d="M12 18h20v6H18v4h-6z" fill="#64748B" stroke="#0F172A" strokeWidth="2" />
            <path d="M32 14h10v5H32z" fill="#0284C7" />
            <path d="M36 27c0 6-6 12-6 17a6 6 0 0 0 12 0c0-5-6-11-6-17z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.2" />
            <path d="M21 34c0 4-4 8-4 11a4 4 0 0 0 8 0c0-3-4-7-4-11z" fill="#7DD3FC" stroke="#0369A1" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'towel':
      return {
        bg: '#FFFBEB',
        border: '#FBBF24',
        svg: (
          <SvgWrap>
            <path d="M10 16h44" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
            <rect x="17" y="16" width="30" height="36" rx="4" fill="#FACC15" stroke="#B45309" strokeWidth="2.4" />
            <path d="M17 42h30M17 46h30" stroke="#EA580C" strokeWidth="2.2" />
            <path d="M22 16v6M32 16v6M42 16v6" stroke="#B45309" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'apple':
      return {
        bg: '#FEF2F2',
        border: '#F87171',
        svg: (
          <SvgWrap>
            <path d="M32 19c-9-4-18 3-18 15 0 12 8 20 15 20 2 0 3-1 3-1s1 1 3 1c7 0 15-8 15-20 0-12-9-19-18-15z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.4" />
            <path d="M32 19V11" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
            <path d="M33 14c5-5 12-4 13 1-5 3-10 2-13-1z" fill="#22C55E" stroke="#166534" strokeWidth="2" />
            <path d="M21 26c-2 3-2 7 0 10" stroke="#FECACA" strokeWidth="2.5" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'ball':
      return {
        bg: '#EFF6FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="22" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" />
            <path d="M13 21c12 7 26 7 38 0M11 36c14-5 28-5 42 0" stroke="#FACC15" strokeWidth="4" />
            <circle cx="32" cy="32" r="22" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
          </SvgWrap>
        ),
      };
    case 'cat':
      return {
        bg: '#FFF7ED',
        border: '#FB923C',
        svg: (
          <SvgWrap>
            <path d="M16 28L14 12l12 8h12l12-8-2 16c3 5 3 13-2 18-5 5-23 5-28 0-5-5-5-13-2-18z" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="25" cy="33" r="2.5" fill="#1E293B" />
            <circle cx="39" cy="33" r="2.5" fill="#1E293B" />
            <path d="M30 38h4l-2 3z" fill="#EC4899" />
            <path d="M10 36h10M10 41h10M44 36h10M44 41h10" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'dog':
      return {
        bg: '#FEF3C7',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <ellipse cx="14" cy="30" rx="6" ry="12" fill="#92400E" stroke="#451A03" strokeWidth="2.2" />
            <ellipse cx="50" cy="30" rx="6" ry="12" fill="#92400E" stroke="#451A03" strokeWidth="2.2" />
            <circle cx="32" cy="33" r="17" fill="#D97706" stroke="#451A03" strokeWidth="2.4" />
            <circle cx="26" cy="30" r="2.5" fill="#1E293B" />
            <circle cx="38" cy="30" r="2.5" fill="#1E293B" />
            <ellipse cx="32" cy="38" rx="5" ry="3.5" fill="#1E293B" />
            <path d="M29 44c2 4 4 4 6 0" fill="#FB7185" stroke="#881337" strokeWidth="1.8" />
          </SvgWrap>
        ),
      };
    case 'egg':
      return {
        bg: '#FEFCE8',
        border: '#EAB308',
        svg: (
          <SvgWrap>
            <ellipse cx="32" cy="46" rx="22" ry="8" fill="#A16207" stroke="#713F12" strokeWidth="2.2" />
            <path d="M32 13c-9 0-15 12-15 21 0 7 6 12 15 12s15-5 15-12c0-9-6-21-15-21z" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="2.4" />
            <path d="M25 22c-2 4-2 8-1 11" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'frog':
      return {
        bg: '#ECFDF5',
        border: '#34D399',
        svg: (
          <SvgWrap>
            <circle cx="22" cy="22" r="7" fill="#22C55E" stroke="#14532D" strokeWidth="2.4" />
            <circle cx="42" cy="22" r="7" fill="#22C55E" stroke="#14532D" strokeWidth="2.4" />
            <circle cx="22" cy="22" r="3" fill="#FFFFFF" />
            <circle cx="42" cy="22" r="3" fill="#FFFFFF" />
            <circle cx="22" cy="22" r="1.4" fill="#0F172A" />
            <circle cx="42" cy="22" r="1.4" fill="#0F172A" />
            <ellipse cx="32" cy="37" rx="20" ry="13" fill="#4ADE80" stroke="#14532D" strokeWidth="2.4" />
            <path d="M22 39q10 7 20 0" stroke="#14532D" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'morning':
      return {
        bg: '#FFFBEB',
        border: '#FBBF24',
        svg: (
          <SvgWrap>
            <rect x="8" y="38" width="48" height="16" rx="6" fill="#86EFAC" />
            <circle cx="32" cy="34" r="13" fill="#FACC15" stroke="#D97706" strokeWidth="2.4" />
            <path d="M32 10v6M15 17l4 4M49 17l-4 4M10 34h6M48 34h6" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'afternoon':
      return {
        bg: '#EFF6FF',
        border: '#38BDF8',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="24" r="11" fill="#FACC15" stroke="#D97706" strokeWidth="2.4" />
            <path d="M32 7v4M32 37v4M15 24h4M45 24h4M20 12l3 3M44 12l-3 3" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M12 48h40v6H12z" fill="#60A5FA" />
          </SvgWrap>
        ),
      };
    case 'evening':
      return {
        bg: '#FFF7ED',
        border: '#FB923C',
        svg: (
          <SvgWrap>
            <rect x="8" y="40" width="48" height="14" rx="5" fill="#7C3AED" fillOpacity="0.25" />
            <path d="M19 40a13 13 0 0 1 26 0z" fill="#FB923C" stroke="#C2410C" strokeWidth="2.4" />
            <path d="M10 40h44" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M18 22c3-2 6 0 7 2 2-2 5-2 7 0" stroke="#0B3C7D" strokeWidth="2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'night':
      return {
        bg: '#EEF2FF',
        border: '#6366F1',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="24" fill="#1E1B4B" />
            <path d="M36 17a14 14 0 1 0 10 23 11 11 0 0 1-10-23z" fill="#FDE047" />
            <circle cx="44" cy="20" r="2" fill="#FFFFFF" />
            <circle cx="22" cy="21" r="1.8" fill="#FFFFFF" />
            <circle cx="48" cy="33" r="1.5" fill="#FDE047" />
          </SvgWrap>
        ),
      };
    case 'namaste':
      return {
        bg: '#FFF8E1',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <path d="M31 15c-3 0-5 3-5 8v21h6V23c0-5-1-8-1-8zM33 15c3 0 5 3 5 8v21h-6V23c0-5 1-8 1-8z" fill="#FBBF8A" stroke="#92400E" strokeWidth="2.2" />
            <path d="M22 44h20v8H22z" fill="#FF9933" stroke="#92400E" strokeWidth="2" />
            <path d="M16 20l4 2M48 20l-4 2" stroke="#E4572E" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'please':
      return {
        bg: '#FDF2F8',
        border: '#F472B6',
        svg: (
          <SvgWrap>
            <rect x="16" y="25" width="32" height="25" rx="4" fill="#F472B6" stroke="#9D174D" strokeWidth="2.2" />
            <path d="M32 25v25M16 35h32" stroke="#FDE047" strokeWidth="4" />
            <path d="M32 25c-7-8-13-3-8 0h16c5-3-1-8-8 0z" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'thankyou':
      return {
        bg: '#F0FDF4',
        border: '#4ADE80',
        svg: (
          <SvgWrap>
            <path d="M32 51S12 39 12 24a10 10 0 0 1 20-3 10 10 0 0 1 20 3c0 15-20 27-20 27z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.4" />
            <path d="M23 23c1-3 4-4 6-3" stroke="#FECACA" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'sorry':
      return {
        bg: '#F4F9FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="20" fill="#FDE047" stroke="#B45309" strokeWidth="2.4" />
            <circle cx="25" cy="27" r="2.5" fill="#1E293B" />
            <circle cx="39" cy="27" r="2.5" fill="#1E293B" />
            <path d="M24 41c4-4 12-4 16 0" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'hop':
      return {
        bg: '#ECFDF5',
        border: '#34D399',
        svg: (
          <SvgWrap>
            <circle cx="34" cy="14" r="6" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2.2" />
            <path d="M34 20v14l-10 8M34 34l9 10M24 25l10-3 10 5" stroke="#0B3C7D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 51q16-6 32 0" stroke="#22C55E" strokeWidth="2.5" strokeDasharray="4 3" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'monkey':
      return {
        bg: '#FEF3C7',
        border: '#D97706',
        svg: (
          <SvgWrap>
            <circle cx="14" cy="30" r="6" fill="#92400E" />
            <circle cx="50" cy="30" r="6" fill="#92400E" />
            <circle cx="32" cy="32" r="17" fill="#78350F" stroke="#451A03" strokeWidth="2.2" />
            <ellipse cx="32" cy="37" rx="12" ry="9" fill="#FDE68A" />
            <circle cx="26" cy="28" r="2.4" fill="#1E293B" />
            <circle cx="38" cy="28" r="2.4" fill="#1E293B" />
            <path d="M27 39q5 4 10 0" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'tree':
      return {
        bg: '#F0FDF4',
        border: '#22C55E',
        svg: (
          <SvgWrap>
            <rect x="27" y="34" width="10" height="20" rx="2" fill="#92400E" />
            <circle cx="32" cy="23" r="14" fill="#22C55E" stroke="#166534" strokeWidth="2.2" />
            <circle cx="21" cy="28" r="9" fill="#4ADE80" stroke="#166534" strokeWidth="2" />
            <circle cx="43" cy="28" r="9" fill="#4ADE80" stroke="#166534" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'duck':
      return {
        bg: '#ECFEFF',
        border: '#38BDF8',
        svg: (
          <SvgWrap>
            <ellipse cx="30" cy="40" rx="16" ry="11" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.2" />
            <circle cx="40" cy="23" r="9" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.2" />
            <path d="M48 22l8 2-8 3z" fill="#F97316" stroke="#9A3412" strokeWidth="1.8" />
            <circle cx="42" cy="21" r="1.8" fill="#1E293B" />
          </SvgWrap>
        ),
      };
    case 'bird':
      return {
        bg: '#EFF6FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <ellipse cx="31" cy="34" rx="15" ry="11" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.2" />
            <path d="M18 31L8 25v12z" fill="#0284C7" />
            <path d="M45 31l9 2-9 3z" fill="#FACC15" stroke="#B45309" strokeWidth="1.6" />
            <circle cx="39" cy="30" r="2" fill="#0F172A" />
            <path d="M24 31c4-8 12-8 14 0" fill="#7DD3FC" stroke="#0369A1" strokeWidth="1.8" />
          </SvgWrap>
        ),
      };
    case 'cow':
      return {
        bg: '#F8FAFC',
        border: '#94A3B8',
        svg: (
          <SvgWrap>
            <path d="M16 18c-3-4-2-7 1-8M48 18c3-4 2-7-1-8" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
            <circle cx="32" cy="31" r="16" fill="#FFFFFF" stroke="#334155" strokeWidth="2.4" />
            <circle cx="24" cy="24" r="5" fill="#334155" />
            <ellipse cx="32" cy="40" rx="11" ry="7" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2" />
            <circle cx="26" cy="29" r="2.2" fill="#0F172A" />
            <circle cx="38" cy="29" r="2.2" fill="#0F172A" />
          </SvgWrap>
        ),
      };
    case 'hen':
      return {
        bg: '#FFFBEB',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <path d="M28 12c3-3 7-3 8 2-4 2-6 1-8-2z" fill="#EF4444" />
            <ellipse cx="32" cy="36" rx="15" ry="13" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.2" />
            <circle cx="32" cy="21" r="8" fill="#FED7AA" stroke="#9A3412" strokeWidth="2.2" />
            <path d="M39 21l6 2-6 2z" fill="#F59E0B" />
            <circle cx="34" cy="20" r="1.8" fill="#0F172A" />
          </SvgWrap>
        ),
      };
    case 'sheep':
      return {
        bg: '#F8FAFC',
        border: '#CBD5E1',
        svg: (
          <SvgWrap>
            <circle cx="24" cy="28" r="10" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="38" cy="28" r="10" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="31" cy="38" r="11" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="32" cy="26" r="9" fill="#334155" />
            <circle cx="29" cy="25" r="1.6" fill="#FFFFFF" />
            <circle cx="35" cy="25" r="1.6" fill="#FFFFFF" />
          </SvgWrap>
        ),
      };
    case 'mango':
      return {
        bg: '#FEF9C3',
        border: '#EAB308',
        svg: (
          <SvgWrap>
            <path d="M35 15c-11 0-17 11-16 21 1 9 8 15 16 15 7 0 11-6 11-13 0-9-3-23-11-23z" fill="#FACC15" stroke="#B45309" strokeWidth="2.4" />
            <path d="M35 15c4-4 9-3 11 1-4 2-8 2-11-1z" fill="#22C55E" stroke="#166534" strokeWidth="1.8" />
          </SvgWrap>
        ),
      };
    case 'banana':
      return {
        bg: '#FEFCE8',
        border: '#FACC15',
        svg: (
          <SvgWrap>
            <path d="M16 42c11 8 28 3 34-16 1-4 3-9 1-12-3 12-16 22-31 21-4 0-6 4-4 7z" fill="#FDE047" stroke="#A16207" strokeWidth="2.4" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'carrot':
      return {
        bg: '#FFF7ED',
        border: '#F97316',
        svg: (
          <SvgWrap>
            <path d="M27 20h10l-5 32z" fill="#F97316" stroke="#9A3412" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M32 20c-4-7-8-8-8-8M32 20V9M32 20c4-7 8-8 8-8" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'peas':
      return {
        bg: '#ECFDF5',
        border: '#4ADE80',
        svg: (
          <SvgWrap>
            <path d="M12 36c12 14 28 14 40-10-12 2-26 2-40 10z" fill="#16A34A" stroke="#14532D" strokeWidth="2.2" />
            <circle cx="24" cy="36" r="4" fill="#86EFAC" />
            <circle cx="33" cy="34" r="4" fill="#86EFAC" />
            <circle cx="42" cy="30" r="4" fill="#86EFAC" />
          </SvgWrap>
        ),
      };
    case 'tomato':
      return {
        bg: '#FEF2F2',
        border: '#EF4444',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="35" r="16" fill="#EF4444" stroke="#991B1B" strokeWidth="2.4" />
            <path d="M24 21l8 4 8-4-5-4-3 3-3-3z" fill="#22C55E" stroke="#166534" strokeWidth="1.6" />
          </SvgWrap>
        ),
      };
    case 'lunch':
      return {
        bg: '#FFFBEB',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="20" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="2.4" />
            <circle cx="26" cy="29" r="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
            <circle cx="38" cy="29" r="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
            <circle cx="32" cy="40" r="5" fill="#22C55E" />
          </SvgWrap>
        ),
      };
    case 'umbrella':
      return {
        bg: '#EFF6FF',
        border: '#38BDF8',
        svg: (
          <SvgWrap>
            <path d="M12 31a20 20 0 0 1 40 0z" fill="#EC4899" stroke="#831843" strokeWidth="2.4" />
            <path d="M32 31v17a4 4 0 0 1-8 0" stroke="#0B3C7D" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M17 12v4M47 12v4M32 7v4" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'rainbow':
      return {
        bg: '#EEF6FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <path d="M10 44a22 22 0 0 1 44 0" stroke="#EF4444" strokeWidth="4" fill="none" />
            <path d="M14 44a18 18 0 0 1 36 0" stroke="#F59E0B" strokeWidth="4" fill="none" />
            <path d="M18 44a14 14 0 0 1 28 0" stroke="#22C55E" strokeWidth="4" fill="none" />
            <path d="M22 44a10 10 0 0 1 20 0" stroke="#3B82F6" strokeWidth="4" fill="none" />
          </SvgWrap>
        ),
      };
    case 'flower':
      return {
        bg: '#FDF2F8',
        border: '#F472B6',
        svg: (
          <SvgWrap>
            <path d="M32 34v20" stroke="#16A34A" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="32" cy="18" r="7" fill="#F472B6" />
            <circle cx="42" cy="25" r="7" fill="#F472B6" />
            <circle cx="38" cy="35" r="7" fill="#F472B6" />
            <circle cx="26" cy="35" r="7" fill="#F472B6" />
            <circle cx="22" cy="25" r="7" fill="#F472B6" />
            <circle cx="32" cy="27" r="6" fill="#FACC15" />
          </SvgWrap>
        ),
      };
    case 'summer':
      return {
        bg: '#FFFBEB',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="13" fill="#FACC15" stroke="#D97706" strokeWidth="2.4" />
            <path d="M32 9v6M32 49v6M9 32h6M49 32h6M16 16l4 4M48 48l-4-4M48 16l-4 4M16 48l4-4" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'winter':
      return {
        bg: '#EFF6FF',
        border: '#38BDF8',
        svg: (
          <SvgWrap>
            <path d="M22 18h20l8 12-6 4-4-6v20H24V28l-4 6-6-4z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M24 44h16" stroke="#FACC15" strokeWidth="3" />
          </SvgWrap>
        ),
      };
    case 'cap':
      return {
        bg: '#FEF2F2',
        border: '#F87171',
        svg: (
          <SvgWrap>
            <path d="M16 38a16 16 0 0 1 32 0z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.4" />
            <path d="M12 38h42c3 0 3 5-2 5H12z" fill="#FACC15" stroke="#7F1D1D" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'basket':
      return {
        bg: '#FEF3C7',
        border: '#D97706',
        svg: (
          <SvgWrap>
            <path d="M18 30c0-10 28-10 28 0" stroke="#92400E" strokeWidth="3" fill="none" />
            <path d="M14 30h36l-5 20H19z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M17 38h30M18 44h28" stroke="#92400E" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'book':
      return {
        bg: '#EEF6FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <path d="M12 18c8-3 15 0 20 4 5-4 12-7 20-4v28c-8-3-15 0-20 4-5-4-12-7-20-4z" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M32 22v28" stroke="#0B3C7D" strokeWidth="2.4" />
          </SvgWrap>
        ),
      };
    case 'rabbit':
      return {
        bg: '#FFF1F2',
        border: '#FB7185',
        svg: (
          <SvgWrap>
            <ellipse cx="25" cy="18" rx="4.5" ry="12" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="2.2" />
            <ellipse cx="39" cy="18" rx="4.5" ry="12" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="2.2" />
            <ellipse cx="25" cy="19" rx="2" ry="7" fill="#FDA4AF" />
            <ellipse cx="39" cy="19" rx="2" ry="7" fill="#FDA4AF" />
            <circle cx="32" cy="39" r="15" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="2.4" />
            <circle cx="26" cy="36" r="2.2" fill="#0F172A" />
            <circle cx="38" cy="36" r="2.2" fill="#0F172A" />
            <ellipse cx="32" cy="41" rx="3" ry="2" fill="#FB7185" />
            <path d="M27 45q5 3 10 0" stroke="#0B3C7D" strokeWidth="2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'squirrel':
      return {
        bg: '#FFF7ED',
        border: '#FB923C',
        svg: (
          <SvgWrap>
            <path d="M44 48c9-4 11-22 2-29-5-4-9 2-7 9 2 7-4 11-4 18" fill="#D97706" stroke="#78350F" strokeWidth="2.2" />
            <ellipse cx="27" cy="40" rx="12" ry="12" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" />
            <circle cx="23" cy="24" r="9" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" />
            <path d="M18 16l2-6 5 5" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
            <circle cx="20" cy="23" r="1.8" fill="#0F172A" />
            <path d="M24 34v12" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'fish':
      return {
        bg: '#ECFEFF',
        border: '#22D3EE',
        svg: (
          <SvgWrap>
            <path d="M44 32l12-9v18z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.2" strokeLinejoin="round" />
            <ellipse cx="28" cy="32" rx="18" ry="12" fill="#22D3EE" stroke="#0369A1" strokeWidth="2.4" />
            <circle cx="19" cy="29" r="2.2" fill="#0F172A" />
            <path d="M27 23c4 6 4 12 0 18" stroke="#0284C7" strokeWidth="2.2" />
          </SvgWrap>
        ),
      };
    case 'school':
      return {
        bg: '#EEF4FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <path d="M12 28L32 14l20 14z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="15" y="28" width="34" height="24" rx="2" fill="#FFFBEB" stroke="#0B3C7D" strokeWidth="2.2" />
            <rect x="27" y="37" width="10" height="15" rx="1.5" fill="#1B5FB0" />
            <rect x="19" y="33" width="6" height="6" fill="#7DD3FC" stroke="#0B3C7D" strokeWidth="1.4" />
            <rect x="39" y="33" width="6" height="6" fill="#7DD3FC" stroke="#0B3C7D" strokeWidth="1.4" />
            <path d="M32 14V7h8l-2 3 2 3h-8" fill="#FACC15" stroke="#B45309" strokeWidth="1.6" />
          </SvgWrap>
        ),
      };
    case 'star':
      return {
        bg: '#FFFBEB',
        border: '#FBBF24',
        svg: (
          <SvgWrap>
            <path d="M32 10l6.8 13.8 15.2 2.2-11 10.7 2.6 15.1L32 44.7l-13.6 7.1 2.6-15.1-11-10.7 15.2-2.2z" fill="#FACC15" stroke="#B45309" strokeWidth="2.4" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'sun':
      return {
        bg: '#FFFBEB',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="13" fill="#FACC15" stroke="#D97706" strokeWidth="2.4" />
            <path d="M32 8v7M32 49v7M8 32h7M49 32h7M15 15l5 5M44 44l5 5M49 15l-5 5M20 44l-5 5" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'mother':
      return {
        bg: '#FFF1F2',
        border: '#FB7185',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="24" r="11" fill="#FBBF8A" stroke="#881337" strokeWidth="2.2" />
            <path d="M21 24c0-7 5-12 11-12s11 5 11 12c-4-4-8-5-11-5s-7 1-11 5z" fill="#1E293B" />
            <circle cx="28" cy="24" r="1.8" fill="#0F172A" />
            <circle cx="36" cy="24" r="1.8" fill="#0F172A" />
            <path d="M28 29q4 3 8 0" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" />
            <path d="M16 54c1-11 8-17 16-17s15 6 16 17z" fill="#EC4899" stroke="#831843" strokeWidth="2.2" />
            <path d="M32 42l-4 4 4 4 4-4z" fill="#FEF08A" />
          </SvgWrap>
        ),
      };
    case 'teacher':
      return {
        bg: '#EEF4FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <rect x="10" y="12" width="44" height="28" rx="3" fill="#14532D" stroke="#78350F" strokeWidth="2.6" />
            <path d="M18 22h16M18 29h24" stroke="#FEF9C3" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="44" cy="40" r="7" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2" />
            <path d="M34 54c1-6 5-9 10-9s9 3 10 9z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'doctor':
      return {
        bg: '#ECFEFF',
        border: '#22D3EE',
        svg: (
          <SvgWrap>
            <rect x="14" y="16" width="36" height="36" rx="8" fill="#FFFFFF" stroke="#0891B2" strokeWidth="2.4" />
            <path d="M29 22h6v9h9v6h-9v9h-6v-9h-9v-6h9z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.6" />
          </SvgWrap>
        ),
      };
    case 'farmer':
      return {
        bg: '#F0FDF4',
        border: '#4ADE80',
        svg: (
          <SvgWrap>
            <path d="M12 46c8-8 32-8 40 0v8H12z" fill="#22C55E" />
            <path d="M32 14v28M32 22c-6-4-10-1-10 3 5 2 8 0 10-3zM32 28c6-4 10-1 10 3-5 2-8 0-10-3z" stroke="#A16207" strokeWidth="2.6" fill="#FACC15" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'soldier':
      return {
        bg: '#FFFBEB',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <path d="M32 10l18 7v15c0 12-8 20-18 24-10-4-18-12-18-24V17z" fill="#16A34A" stroke="#14532D" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M23 31l6 6 13-13" stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'grain':
      return {
        bg: '#FEF3C7',
        border: '#D97706',
        svg: (
          <SvgWrap>
            <ellipse cx="24" cy="36" rx="7" ry="11" transform="rotate(-20 24 36)" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            <ellipse cx="40" cy="36" rx="7" ry="11" transform="rotate(20 40 36)" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
            <ellipse cx="32" cy="24" rx="7" ry="11" fill="#FBBF24" stroke="#78350F" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'house':
      return {
        bg: '#FFF7ED',
        border: '#FB923C',
        svg: (
          <SvgWrap>
            <path d="M12 31L32 14l20 17z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="16" y="31" width="32" height="21" rx="2" fill="#FEF3C7" stroke="#78350F" strokeWidth="2.2" />
            <rect x="27" y="38" width="10" height="14" rx="1.5" fill="#92400E" />
          </SvgWrap>
        ),
      };
    case 'ant':
      return {
        bg: '#FFF1F2',
        border: '#F43F5E',
        svg: (
          <SvgWrap>
            <ellipse cx="42" cy="34" rx="9" ry="7" fill="#991B1B" />
            <circle cx="29" cy="33" r="5" fill="#B91C1C" />
            <circle cx="19" cy="30" r="6" fill="#DC2626" />
            <path d="M15 24l-4-6M20 24l-2-6M25 38l-3 9M31 38l0 9M38 39l4 8" stroke="#450A0A" strokeWidth="2.2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'tongue':
      return {
        bg: '#FFF1F2',
        border: '#FB7185',
        svg: (
          <SvgWrap>
            <path d="M16 26c6-6 26-6 32 0" stroke="#881337" strokeWidth="3" strokeLinecap="round" />
            <path d="M21 26v13a11 11 0 0 0 22 0V26z" fill="#FB7185" stroke="#881337" strokeWidth="2.4" />
            <path d="M32 27v14" stroke="#BE123C" strokeWidth="2.2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'cheek':
      return {
        bg: '#FFF7ED',
        border: '#FDBA74',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="33" r="19" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2.2" />
            <circle cx="22" cy="38" r="5" fill="#FB7185" fillOpacity="0.6" />
            <circle cx="42" cy="38" r="5" fill="#FB7185" fillOpacity="0.6" />
            <circle cx="25" cy="30" r="2.2" fill="#0B3C7D" />
            <circle cx="39" cy="30" r="2.2" fill="#0B3C7D" />
            <path d="M27 42q5 4 10 0" stroke="#881337" strokeWidth="2.2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'arm':
      return {
        bg: '#FEF3C7',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <path d="M16 44h18l10-16-6-6-10 12H16z" fill="#FBBF8A" stroke="#8A4B08" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="44" cy="20" r="6" fill="#FBBF8A" stroke="#8A4B08" strokeWidth="2.2" />
          </SvgWrap>
        ),
      };
    case 'foot':
      return {
        bg: '#EFF6FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <path d="M22 14v22l-8 8c-2 2 0 6 4 6h26c4 0 6-3 5-6-1-4-8-5-13-7V14z" fill="#FBBF8A" stroke="#8A4B08" strokeWidth="2.4" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'skin':
      return {
        bg: '#FFFBEB',
        border: '#FCD34D',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="20" fill="#FDE68A" stroke="#B45309" strokeWidth="2.2" />
            <path d="M18 32c5-5 23-5 28 0" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
            <path d="M22 40l4-6 4 6 4-6 4 6" stroke="#92400E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'bag':
      return {
        bg: '#EEF2FF',
        border: '#818CF8',
        svg: (
          <SvgWrap>
            <path d="M24 18a8 8 0 0 1 16 0" stroke="#312E81" strokeWidth="3" />
            <rect x="16" y="18" width="32" height="32" rx="6" fill="#6366F1" stroke="#312E81" strokeWidth="2.4" />
            <rect x="22" y="30" width="20" height="12" rx="3" fill="#FBBF24" stroke="#312E81" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'goat':
      return {
        bg: '#F8FAFC',
        border: '#94A3B8',
        svg: (
          <SvgWrap>
            <ellipse cx="34" cy="36" rx="14" ry="10" fill="#E2E8F0" stroke="#334155" strokeWidth="2.2" />
            <circle cx="20" cy="26" r="7" fill="#F1F5F9" stroke="#334155" strokeWidth="2.2" />
            <path d="M17 19l-3-6M23 19l2-6" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M24 45v7M30 45v7M40 45v7M44 45v7" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'ice':
      return {
        bg: '#ECFEFF',
        border: '#22D3EE',
        svg: (
          <SvgWrap>
            <rect x="16" y="16" width="32" height="32" rx="6" fill="#A5F3FC" stroke="#0891B2" strokeWidth="2.4" />
            <path d="M22 24l8 8M34 22l8 8M24 38l10-10" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'jug':
      return {
        bg: '#FEF9C3',
        border: '#EAB308',
        svg: (
          <SvgWrap>
            <path d="M22 18h18l3 28a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4z" fill="#FACC15" stroke="#854D0E" strokeWidth="2.4" />
            <path d="M40 23c7 0 9 13 1 15" stroke="#854D0E" strokeWidth="2.8" fill="none" />
          </SvgWrap>
        ),
      };
    case 'kite':
      return {
        bg: '#F0F9FF',
        border: '#38BDF8',
        svg: (
          <SvgWrap>
            <path d="M32 10l16 18-16 20-16-20z" fill="#EF4444" stroke="#0B3C7D" strokeWidth="2.2" />
            <path d="M32 10v38M16 28h32" stroke="#FFC93C" strokeWidth="2" />
            <path d="M32 48c-4 4 4 6 0 10" stroke="#0B3C7D" strokeWidth="2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'lion':
      return {
        bg: '#FFF7ED',
        border: '#FB923C',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="20" fill="#D97706" stroke="#78350F" strokeWidth="2.2" />
            <circle cx="32" cy="33" r="12" fill="#FCD34D" stroke="#78350F" strokeWidth="2" />
            <circle cx="28" cy="31" r="2" fill="#1E293B" />
            <circle cx="36" cy="31" r="2" fill="#1E293B" />
            <path d="M30 37h4l-2 3z" fill="#78350F" />
          </SvgWrap>
        ),
      };
    case 'orange':
      return {
        bg: '#FFF7ED',
        border: '#FB923C',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="35" r="16" fill="#F97316" stroke="#9A3412" strokeWidth="2.4" />
            <path d="M32 19c2-5 8-7 11-4-3 4-7 5-11 4z" fill="#22C55E" />
          </SvgWrap>
        ),
      };
    case 'parrot':
      return {
        bg: '#F0FDF4',
        border: '#4ADE80',
        svg: (
          <SvgWrap>
            <ellipse cx="32" cy="34" rx="11" ry="15" fill="#22C55E" stroke="#14532D" strokeWidth="2.2" />
            <circle cx="32" cy="21" r="8" fill="#4ADE80" stroke="#14532D" strokeWidth="2.2" />
            <path d="M39 20l8 3-7 4z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" />
            <circle cx="34" cy="19" r="1.8" fill="#0F172A" />
          </SvgWrap>
        ),
      };
    case 'quilt':
      return {
        bg: '#FDF2F8',
        border: '#F472B6',
        svg: (
          <SvgWrap>
            <rect x="14" y="14" width="36" height="36" rx="5" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2.2" />
            <rect x="14" y="14" width="18" height="18" fill="#60A5FA" fillOpacity="0.5" />
            <rect x="32" y="32" width="18" height="18" fill="#FACC15" fillOpacity="0.6" />
            <path d="M32 14v36M14 32h36" stroke="#9D174D" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'rat':
      return {
        bg: '#F8FAFC',
        border: '#94A3B8',
        svg: (
          <SvgWrap>
            <ellipse cx="34" cy="37" rx="14" ry="9" fill="#94A3B8" stroke="#334155" strokeWidth="2.2" />
            <circle cx="24" cy="27" r="5" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
            <circle cx="22" cy="35" r="2" fill="#0F172A" />
            <path d="M48 37c6 0 7-8 4-11" stroke="#F43F5E" strokeWidth="2.2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'table':
      return {
        bg: '#FFFBEB',
        border: '#D97706',
        svg: (
          <SvgWrap>
            <rect x="12" y="22" width="40" height="7" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <path d="M18 29v21M46 29v21M24 29v16M40 29v16" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'van':
      return {
        bg: '#FFF7ED',
        border: '#FB923C',
        svg: (
          <SvgWrap>
            <rect x="10" y="22" width="42" height="20" rx="5" fill="#F97316" stroke="#7C2D12" strokeWidth="2.2" />
            <rect x="34" y="26" width="13" height="8" rx="2" fill="#E0F2FE" />
            <circle cx="20" cy="44" r="5" fill="#1E293B" />
            <circle cx="42" cy="44" r="5" fill="#1E293B" />
          </SvgWrap>
        ),
      };
    case 'well':
      return {
        bg: '#EFF6FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <rect x="18" y="34" width="28" height="16" rx="3" fill="#CBD5E1" stroke="#334155" strokeWidth="2.2" />
            <path d="M20 34V18h24v16M16 18l16-8 16 8z" fill="#B45309" fillOpacity="0.85" stroke="#78350F" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'xray':
      return {
        bg: '#F1F5F9',
        border: '#475569',
        svg: (
          <SvgWrap>
            <rect x="16" y="12" width="32" height="40" rx="4" fill="#0F172A" stroke="#475569" strokeWidth="2.2" />
            <path d="M32 18v24M24 24h16M23 30h18M25 36h14" stroke="#E2E8F0" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'yarn':
      return {
        bg: '#FFF1F2',
        border: '#FB7185',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="34" r="15" fill="#E11D48" stroke="#881337" strokeWidth="2.2" />
            <path d="M20 29c8-4 16 6 24 0M20 39c8-4 16 6 24 0" stroke="#FECDD3" strokeWidth="2" />
            <path d="M44 42c6 2 8 6 6 10" stroke="#E11D48" strokeWidth="2.4" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'zebra':
      return {
        bg: '#F8FAFC',
        border: '#334155',
        svg: (
          <SvgWrap>
            <ellipse cx="34" cy="36" rx="14" ry="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.4" />
            <circle cx="21" cy="24" r="7" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
            <path d="M26 29v14M32 27v16M38 27v16M43 30v12" stroke="#0F172A" strokeWidth="2.8" />
          </SvgWrap>
        ),
      };
    case 'axe':
      return {
        bg: '#FEF2F2',
        border: '#94A3B8',
        svg: (
          <SvgWrap>
            <path d="M20 48L44 16" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <path d="M36 14l14 10-8 10-12-8z" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'bee':
      return {
        bg: '#FEFCE8',
        border: '#FACC15',
        svg: (
          <SvgWrap>
            <ellipse cx="32" cy="35" rx="14" ry="10" fill="#FACC15" stroke="#0F172A" strokeWidth="2.2" />
            <path d="M28 26v18M36 26v18" stroke="#0F172A" strokeWidth="3" />
            <ellipse cx="28" cy="21" rx="6" ry="5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.8" />
            <ellipse cx="37" cy="21" rx="6" ry="5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.8" />
          </SvgWrap>
        ),
      };
    case 'cart':
      return {
        bg: '#FFFBEB',
        border: '#D97706',
        svg: (
          <SvgWrap>
            <rect x="14" y="24" width="32" height="14" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="2.2" />
            <circle cx="22" cy="43" r="6" fill="#78350F" />
            <circle cx="38" cy="43" r="6" fill="#78350F" />
            <path d="M46 31h10" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'door':
      return {
        bg: '#FFF7ED',
        border: '#B45309',
        svg: (
          <SvgWrap>
            <rect x="18" y="12" width="28" height="40" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="2.4" />
            <rect x="23" y="17" width="18" height="13" fill="#D97706" />
            <circle cx="41" cy="34" r="2.5" fill="#FFC93C" />
          </SvgWrap>
        ),
      };
    case 'elephant':
      return {
        bg: '#F1F5F9',
        border: '#64748B',
        svg: (
          <SvgWrap>
            <ellipse cx="34" cy="35" rx="15" ry="12" fill="#94A3B8" stroke="#334155" strokeWidth="2.2" />
            <circle cx="21" cy="27" r="9" fill="#CBD5E1" stroke="#334155" strokeWidth="2.2" />
            <path d="M13 30c-3 7 0 14 5 14" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </SvgWrap>
        ),
      };
    case 'balloon':
      return {
        bg: '#FEF2F2',
        border: '#EF4444',
        svg: (
          <SvgWrap>
            <ellipse cx="32" cy="26" rx="13" ry="16" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" />
            <path d="M32 42v14" stroke="#475569" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'clock':
      return {
        bg: '#FFFBEB',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="18" fill="#FFFFFF" stroke="#B45309" strokeWidth="3" />
            <path d="M32 20v12l8 4" stroke="#0B3C7D" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'drum':
      return {
        bg: '#FFF1F2',
        border: '#E11D48',
        svg: (
          <SvgWrap>
            <ellipse cx="32" cy="22" rx="17" ry="6" fill="#FEF3C7" stroke="#78350F" strokeWidth="2" />
            <path d="M15 22v18c0 4 34 4 34 0V22" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" />
            <path d="M18 26l7 13 7-13 7 13 7-13" stroke="#FFC93C" strokeWidth="2.2" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'father':
      return {
        bg: '#EEF6FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="21" r="10" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2.2" />
            <path d="M22 19c1-7 19-7 20 0-4-4-16-4-20 0z" fill="#1E293B" />
            <circle cx="28.5" cy="21" r="1.4" fill="#0B3C7D" />
            <circle cx="35.5" cy="21" r="1.4" fill="#0B3C7D" />
            <path d="M28 25c2 2 6 2 8 0" stroke="#0B3C7D" strokeWidth="2" strokeLinecap="round" />
            <path d="M16 52c2-12 8-18 16-18s14 6 16 18z" fill="#1B5FB0" stroke="#0B3C7D" strokeWidth="2.2" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'grandmother':
      return {
        bg: '#FFF5F5',
        border: '#F472B6',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="23" r="10" fill="#FBBF8A" stroke="#7C2D12" strokeWidth="2.2" />
            <path d="M22 20c0-8 20-8 20 0-5-5-15-5-20 0z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
            <circle cx="32" cy="11" r="4" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
            <circle cx="28" cy="23" r="3" stroke="#0B3C7D" strokeWidth="1.6" fill="none" />
            <circle cx="36" cy="23" r="3" stroke="#0B3C7D" strokeWidth="1.6" fill="none" />
            <path d="M16 52c2-12 8-18 16-18s14 6 16 18z" fill="#EC4899" stroke="#9D174D" strokeWidth="2.2" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'bear':
      return {
        bg: '#FEF3C7',
        border: '#B45309',
        svg: (
          <SvgWrap>
            <circle cx="19" cy="19" r="6" fill="#92400E" stroke="#451A03" strokeWidth="2" />
            <circle cx="45" cy="19" r="6" fill="#92400E" stroke="#451A03" strokeWidth="2" />
            <circle cx="32" cy="34" r="17" fill="#A16207" stroke="#451A03" strokeWidth="2.2" />
            <ellipse cx="32" cy="39" rx="8" ry="6" fill="#FDE68A" />
            <circle cx="26" cy="30" r="2.2" fill="#1E293B" />
            <circle cx="38" cy="30" r="2.2" fill="#1E293B" />
            <ellipse cx="32" cy="37" rx="3" ry="2.2" fill="#451A03" />
          </SvgWrap>
        ),
      };
    case 'cloud':
      return {
        bg: '#E0F2FE',
        border: '#38BDF8',
        svg: (
          <SvgWrap>
            <path d="M18 44h28a10 10 0 0 0 2-19.8A13 13 0 0 0 23 21a11 11 0 0 0-5 23z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'lamp':
      return {
        bg: '#FFFBEB',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <path d="M32 10c6 8 7 15 0 20-7-5-6-12 0-20z" fill="#F97316" stroke="#B45309" strokeWidth="1.8" />
            <path d="M32 16c3 4 3.5 8 0 11-3.5-3-3-7 0-11z" fill="#FDE047" />
            <path d="M13 36c4 10 34 10 38 0-8 2-30 2-38 0z" fill="#B45309" stroke="#78350F" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M22 48h20" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'spoon':
      return {
        bg: '#F1F5F9',
        border: '#94A3B8',
        svg: (
          <SvgWrap>
            <ellipse cx="32" cy="19" rx="9" ry="11" fill="#E2E8F0" stroke="#334155" strokeWidth="2.2" />
            <rect x="29.5" y="29" width="5" height="24" rx="2.5" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'mat':
      return {
        bg: '#FEF3C7',
        border: '#D97706',
        svg: (
          <SvgWrap>
            <path d="M12 44l10-22h28l-10 22z" fill="#FCD34D" stroke="#92400E" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M19 36h26M23 29h25" stroke="#B45309" strokeWidth="2" />
            <path d="M28 22l-8 22M38 22l-8 22" stroke="#D97706" strokeWidth="1.8" />
          </SvgWrap>
        ),
      };
    case 'sea':
    case 'pond':
      return {
        bg: '#E0F2FE',
        border: '#0284C7',
        svg: (
          <SvgWrap>
            <ellipse cx="32" cy="36" rx="24" ry="14" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.2" />
            <path d="M14 34q6-5 12 0t12 0 12 0M18 42q5-4 10 0t10 0 8 0" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </SvgWrap>
        ),
      };
    case 'tooth':
      return {
        bg: '#F0F9FF',
        border: '#7DD3FC',
        svg: (
          <SvgWrap>
            <path d="M22 14c-6 0-10 5-9 13 1 9 4 21 8 21 3 0 4-9 6-9h10c2 0 3 9 6 9 4 0 7-12 8-21 1-8-3-13-9-13-4 0-7 2-10 2s-6-2-10-2z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M24 22c2-2 5-2 7 0" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'sugarcane':
      return {
        bg: '#ECFDF5',
        border: '#16A34A',
        svg: (
          <SvgWrap>
            <rect x="25" y="12" width="7" height="40" rx="3" transform="rotate(-8 28 32)" fill="#86EFAC" stroke="#166534" strokeWidth="2" />
            <path d="M23 23h9M24 33h9M25 43h9" stroke="#166534" strokeWidth="2" />
            <path d="M32 16c9-6 15-4 18 2-8 2-13 1-18-2z" fill="#22C55E" stroke="#166534" strokeWidth="1.8" />
          </SvgWrap>
        ),
      };
    case 'leaf':
      return {
        bg: '#F0FDF4',
        border: '#22C55E',
        svg: (
          <SvgWrap>
            <path d="M16 48C14 26 28 14 48 14c2 20-10 34-32 34z" fill="#4ADE80" stroke="#166534" strokeWidth="2.3" strokeLinejoin="round" />
            <path d="M16 48L42 22M28 36v-9M34 30h8" stroke="#166534" strokeWidth="2.1" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'circle':
      return {
        bg: '#EEF6FF',
        border: '#1B5FB0',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="19" fill="#93C5FD" stroke="#0B3C7D" strokeWidth="3.2" />
            <circle cx="32" cy="32" r="5" fill="#FFC93C" />
          </SvgWrap>
        ),
      };
    case 'garden':
    case 'farm':
    case 'village':
      return {
        bg: '#F0FDF4',
        border: '#4ADE80',
        svg: (
          <SvgWrap>
            <rect x="8" y="38" width="48" height="16" rx="4" fill="#86EFAC" />
            <rect x="15" y="24" width="18" height="18" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
            <path d="M12 24l12-10 12 10z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="46" cy="24" r="9" fill="#22C55E" stroke="#166534" strokeWidth="2" />
            <rect x="44" y="32" width="4" height="10" fill="#78350F" />
          </SvgWrap>
        ),
      };
    case 'city':
      return {
        bg: '#F1F5F9',
        border: '#64748B',
        svg: (
          <SvgWrap>
            <rect x="10" y="22" width="16" height="30" rx="2" fill="#93C5FD" stroke="#0B3C7D" strokeWidth="2" />
            <rect x="26" y="12" width="18" height="40" rx="2" fill="#FCD34D" stroke="#92400E" strokeWidth="2" />
            <rect x="44" y="28" width="12" height="24" rx="2" fill="#A5B4FC" stroke="#312E81" strokeWidth="2" />
            <path d="M31 19h8M31 26h8M31 33h8" stroke="#92400E" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'window':
      return {
        bg: '#E0F2FE',
        border: '#38BDF8',
        svg: (
          <SvgWrap>
            <rect x="12" y="12" width="40" height="40" rx="4" fill="#BAE6FD" stroke="#0B3C7D" strokeWidth="2.8" />
            <path d="M32 12v40M12 32h40" stroke="#0B3C7D" strokeWidth="2.8" />
            <circle cx="22" cy="22" r="4" fill="#FDE047" />
          </SvgWrap>
        ),
      };
    case 'sleep':
      return {
        bg: '#EEF2FF',
        border: '#818CF8',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="34" r="16" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2.2" />
            <path d="M23 32q3 3 6 0M35 32q3 3 6 0" stroke="#0B3C7D" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M29 40q3 2 6 0" stroke="#0B3C7D" strokeWidth="2" strokeLinecap="round" fill="none" />
            <text x="41" y="20" fill="#4F46E5" fontSize="13" fontWeight="800">Z</text>
            <text x="49" y="14" fill="#4F46E5" fontSize="9" fontWeight="800">z</text>
          </SvgWrap>
        ),
      };
    case 'garland':
      return {
        bg: '#FFF7ED',
        border: '#FB923C',
        svg: (
          <SvgWrap>
            <path d="M12 16c6 30 34 30 40 0" stroke="#166534" strokeWidth="2.5" fill="none" />
            <circle cx="17" cy="29" r="5" fill="#F97316" />
            <circle cx="27" cy="38" r="5" fill="#FACC15" />
            <circle cx="37" cy="38" r="5" fill="#F97316" />
            <circle cx="47" cy="29" r="5" fill="#FACC15" />
          </SvgWrap>
        ),
      };
    case 'poem':
      return {
        bg: '#FDF4FF',
        border: '#C084FC',
        svg: (
          <SvgWrap>
            <rect x="14" y="12" width="32" height="40" rx="4" fill="#FFFFFF" stroke="#7E22CE" strokeWidth="2.2" />
            <path d="M21 22h18M21 29h14M21 36h18M21 43h11" stroke="#7E22CE" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="46" cy="40" r="6" fill="#FACC15" stroke="#B45309" strokeWidth="1.8" />
          </SvgWrap>
        ),
      };
    case 'clever':
    case 'healthy':
      return {
        bg: '#FFFBEB',
        border: '#FACC15',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="28" r="13" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.4" />
            <rect x="25" y="42" width="14" height="9" rx="3" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
            <path d="M32 7v5M11 28h5M48 28h5M17 13l3.5 3.5M47 13l-3.5 3.5" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'wool':
      return {
        bg: '#F8FAFC',
        border: '#94A3B8',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="34" r="16" fill="#F1F5F9" stroke="#475569" strokeWidth="2.2" />
            <path d="M20 28q12 6 24 0M18 38q14-6 28 0M25 20q10 14 2 28" stroke="#64748B" strokeWidth="2" fill="none" />
          </SvgWrap>
        ),
      };
    case 'violet':
      return {
        bg: '#F5F3FF',
        border: '#8B5CF6',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="32" r="18" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="2.4" />
            <circle cx="26" cy="26" r="4" fill="#C4B5FD" />
          </SvgWrap>
        ),
      };
    case 'saw':
      return {
        bg: '#F8FAFC',
        border: '#64748B',
        svg: (
          <SvgWrap>
            <path d="M12 28l34-10 4 14-30 12-4-4 3-3-4-2 2-3-5-4z" fill="#CBD5E1" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
            <rect x="44" y="16" width="10" height="16" rx="3" transform="rotate(-16 49 24)" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'chariot':
      return {
        bg: '#FEF2F2',
        border: '#DC2626',
        svg: (
          <SvgWrap>
            <path d="M20 34V18l12-8 12 8v16z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="14" y="34" width="36" height="8" rx="2" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
            <circle cx="22" cy="46" r="6" fill="#92400E" stroke="#451A03" strokeWidth="2" />
            <circle cx="42" cy="46" r="6" fill="#92400E" stroke="#451A03" strokeWidth="2" />
          </SvgWrap>
        ),
      };
    case 'guava':
      return {
        bg: '#F0FDF4',
        border: '#22C55E',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="36" r="16" fill="#86EFAC" stroke="#166534" strokeWidth="2.4" />
            <path d="M32 20V13" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
            <ellipse cx="39" cy="15" rx="6" ry="3.2" fill="#22C55E" />
          </SvgWrap>
        ),
      };
    case 'papaya':
      return {
        bg: '#FFF7ED',
        border: '#FB923C',
        svg: (
          <SvgWrap>
            <ellipse cx="32" cy="34" rx="14" ry="20" fill="#FB923C" stroke="#9A3412" strokeWidth="2.3" />
            <ellipse cx="32" cy="34" rx="6" ry="11" fill="#FDBA74" />
            <circle cx="31" cy="31" r="1.5" fill="#1E293B" />
            <circle cx="34" cy="35" r="1.5" fill="#1E293B" />
            <circle cx="30" cy="38" r="1.5" fill="#1E293B" />
          </SvgWrap>
        ),
      };
    case 'fisherman':
      return {
        bg: '#E0F2FE',
        border: '#0284C7',
        svg: (
          <SvgWrap>
            <path d="M12 42h40l-7 10H19z" fill="#92400E" stroke="#451A03" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="28" cy="24" r="6" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2" />
            <path d="M22 42c1-9 11-9 12 0" fill="#1B5FB0" />
            <path d="M33 27l17-12v22" stroke="#334155" strokeWidth="2" fill="none" />
          </SvgWrap>
        ),
      };
    case 'empty':
      return {
        bg: '#F8FAFC',
        border: '#94A3B8',
        svg: (
          <SvgWrap>
            <path d="M14 26h36l-5 24H19z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.4" strokeDasharray="4 3" strokeLinejoin="round" />
            <path d="M20 26l12-10 12 10" stroke="#64748B" strokeWidth="2.2" fill="none" />
          </SvgWrap>
        ),
      };
    case 'tail':
      return {
        bg: '#FEF3C7',
        border: '#D97706',
        svg: (
          <SvgWrap>
            <path d="M14 48c10-2 14-14 22-24 6-8 16-8 14 2-2 8-12 6-10 0" stroke="#92400E" strokeWidth="6" strokeLinecap="round" fill="none" />
          </SvgWrap>
        ),
      };
    case 'child':
      return {
        bg: '#FFF8E1',
        border: '#FFC93C',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="26" r="12" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2.2" />
            <circle cx="27.5" cy="25" r="1.6" fill="#0B3C7D" />
            <circle cx="36.5" cy="25" r="1.6" fill="#0B3C7D" />
            <path d="M27 30q5 4 10 0" stroke="#0B3C7D" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M18 52c2-11 7-15 14-15s12 4 14 15z" fill="#FFC93C" stroke="#0B3C7D" strokeWidth="2.2" strokeLinejoin="round" />
          </SvgWrap>
        ),
      };
    case 'fan':
      return {
        bg: '#EFF6FF',
        border: '#60A5FA',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="24" r="16" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.2" />
            <ellipse cx="32" cy="14.5" rx="4.2" ry="7.2" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.6" />
            <ellipse cx="23.8" cy="28.8" rx="4.2" ry="7.2" transform="rotate(-120 23.8 28.8)" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.6" />
            <ellipse cx="40.2" cy="28.8" rx="4.2" ry="7.2" transform="rotate(120 40.2 28.8)" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.6" />
            <circle cx="32" cy="24" r="4" fill="#FFC93C" stroke="#1E3A8A" strokeWidth="1.8" />
            <rect x="29.5" y="40" width="5" height="9" rx="1.5" fill="#1D4ED8" />
            <path d="M20 53a12 6 0 0 1 24 0z" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="32" cy="50.5" r="1.5" fill="#FEF08A" />
          </SvgWrap>
        ),
      };
    case 'finger':
      return {
        bg: '#FFF8E1',
        border: '#F59E0B',
        svg: (
          <SvgWrap>
            <circle cx="32" cy="16" r="10" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2" strokeDasharray="3 2" />
            <path d="M27 36V17a5 5 0 0 1 10 0v19" fill="#FBBF8A" stroke="#8A4B08" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="29.2" y="14.5" width="5.6" height="5" rx="2.2" fill="#FFF7ED" stroke="#C2410C" strokeWidth="1.2" />
            <path d="M21 38c0-3 2.5-5 6-5h12c5 0 8 3 8 8v3c0 7-5 11-13 11s-13-4-13-11z" fill="#FBBF8A" stroke="#8A4B08" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M27 37h10M27 42h10" stroke="#C2410C" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
          </SvgWrap>
        ),
      };
    case 'milk':
      return {
        bg: '#F0F9FF',
        border: '#38BDF8',
        svg: (
          <SvgWrap>
            <path d="M16 19l6-8h14l6 8v33a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2z" fill="#FFFFFF" stroke="#0369A1" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M16 19h26v9H16z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.8" />
            <path d="M22 11h14l6 8H16z" fill="#7DD3FC" stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
            <path d="M29 36c3 4 5 6.5 5 8.5a5 5 0 1 1-10 0c0-2 2-4.5 5-8.5z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
            <path d="M38 30h14l-2 22a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2z" fill="#FFFFFF" stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
            <path d="M39 36h12l-1.5 16h-9z" fill="#F8FAFC" />
            <path d="M38.5 34.5h13" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" />
          </SvgWrap>
        ),
      };
    case 'mug':
      return {
        bg: '#FEF2F2',
        border: '#F87171',
        svg: (
          <SvgWrap>
            <path d="M41 26h5a7 7 0 0 1 0 14h-5" fill="none" stroke="#B91C1C" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15 22h26v22a8 8 0 0 1-8 8H23a8 8 0 0 1-8-8z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.3" strokeLinejoin="round" />
            <ellipse cx="28" cy="22" rx="13" ry="3.8" fill="#FEF3C7" stroke="#991B1B" strokeWidth="2" />
            <ellipse cx="28" cy="22.3" rx="9.5" ry="2.2" fill="#92400E" opacity="0.6" />
            <path d="M23 15c-1.5-2.5 1.5-4.5 0-7M29 14c-1.5-2.5 1.5-4.5 0-7M35 15c-1.5-2.5 1.5-4.5 0-7" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            <circle cx="23" cy="36" r="2.2" fill="#FEF08A" />
            <circle cx="33" cy="39" r="1.8" fill="#FEF08A" />
          </SvgWrap>
        ),
      };
    case 'pencil':
    default:
      return {
        bg: '#FFF8E1',
        border: '#FFC93C',
        svg: (
          <SvgWrap>
            <path d="M17 47l3-11L42 14l8 8-22 22z" fill="#FACC15" stroke="#0B3C7D" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M17 47l3-11 8 8z" fill="#FBBF8A" stroke="#0B3C7D" strokeWidth="2" />
            <path d="M40 16l8 8" stroke="#EF4444" strokeWidth="3.5" />
          </SvgWrap>
        ),
      };
  }
}

export function PictureBadge({
  visualKey,
  textHint,
  size = 'md',
  className = '',
}: {
  visualKey?: string;
  textHint?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const key = resolveVisualKey(visualKey, textHint);
  if (!key) return null;

  const art = renderArtwork(key);
  const dims =
    size === 'lg'
      ? 'h-20 w-20 p-2 rounded-2xl'
      : size === 'sm'
        ? 'h-9 w-9 p-1 rounded-xl'
        : 'h-12 w-12 p-1.5 rounded-2xl';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border-2 shadow-sm ${dims} ${className}`}
      style={{ backgroundColor: art.bg, borderColor: art.border }}
      aria-hidden="true"
    >
      {art.svg}
    </span>
  );
}
