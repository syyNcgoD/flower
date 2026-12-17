import React, { useState } from 'react';
import { Cookie, Edit3, Heart, Moon, Sparkles } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { PetSpecies } from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';
import { RealmBackdrop } from '../universe/RealmBackdrop';

interface PetHouseRealmProps {
  onSparkleSound?: () => void;
}

const PET_SPECIES_OPTIONS: { id: PetSpecies; labelFa: string; defaultName: string }[] = [
  { id: 'bunny', labelFa: 'خرگوش سفید', defaultName: 'برفی' },
  { id: 'kitten', labelFa: 'گربه کوچولو', defaultName: 'پشمک' },
  { id: 'fox', labelFa: 'روباه جادویی', defaultName: 'کهربا' },
];

const PET_ACCESSORIES = [
  { id: 'crown', labelFa: 'تاج گل' },
  { id: 'scarf', labelFa: 'شال یاسی' },
  { id: 'bow', labelFa: 'پاپیون ستاره‌ای' },
  { id: 'bell', labelFa: 'زنگوله طلایی' },
  { id: 'none', labelFa: 'بدون اکسسوری' },
];

export const PetHouseRealm: React.FC<PetHouseRealmProps> = ({ onSparkleSound }) => {
  const { state, updatePet, unlockAchievement } = useUniverse();
  const { pet } = state;

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(pet.name);
  const [bubbleText, setBubbleText] = useState<string>('خوش اومدی آتنا! اینجا همیشه برات آرامشه.');

  const triggerAction = (
    mood: 'happy' | 'playful' | 'sleepy' | 'cuddled',
    message: string,
    extraTreat = false
  ) => {
    onSparkleSound?.();
    const nextTreats = extraTreat ? pet.treatsGiven + 1 : pet.treatsGiven;
    updatePet({ mood, treatsGiven: nextTreats });
    setBubbleText(message);
    if (nextTreats >= 3) {
      unlockAchievement('دوست مهربان حیوان کوچولو');
    }
  };

  return (
    <div className="realm-shell realm-pet-house" dir="rtl">
      <RealmBackdrop asset={UNIVERSE_ASSETS.mainGardenFountain} variant="warm" />
      <div className="realm-header-band">
        <div>
          <h1 className="realm-title">خانه حیوان کوچولو</h1>
          <p className="realm-subtitle">
            همراه مهربون تو توی باغ — همیشه سرحال و منتظر نوازش یا بازی‌های آرومه
          </p>
        </div>

        {/* Species Picker */}
        <div className="pet-species-tabs">
          {PET_SPECIES_OPTIONS.map((sp) => (
            <button
              key={sp.id}
              type="button"
              className={`variety-chip ${pet.species === sp.id ? 'is-selected' : ''}`}
              onClick={() => {
                onSparkleSound?.();
                updatePet({ species: sp.id, mood: 'happy' });
                setBubbleText(`سلام آتنا! من ${pet.name} هستم.`);
              }}
            >
              {sp.labelFa}
            </button>
          ))}
        </div>
      </div>

      <div className="pet-cottage-stage">
        {/* Speech Bubble */}
        <div className="pet-speech-bubble" role="status">
          <span>{bubbleText}</span>
        </div>

        {/* Expressive Animated SVG Companion */}
        <button
          type="button"
          className={`pet-avatar-btn mood-${pet.mood}`}
          onClick={() => triggerAction('cuddled', 'چه نوازش لطیفی! خیلی خوشحالم که اومدی.')}
          aria-label={`نوازش ${pet.name}`}
        >
          <svg viewBox="0 0 240 240" className="pet-svg" fill="none">
            <ellipse cx="120" cy="204" rx="68" ry="14" fill="rgba(52,72,60,0.12)" />

            {/* Playful chasing butterfly when playing */}
            {pet.mood === 'playful' && (
              <g className="pet-chased-butterfly" transform="translate(185 68)">
                <ellipse cx="-7" cy="0" rx="8" ry="5" fill="#E8B7C5" />
                <ellipse cx="7" cy="0" rx="8" ry="5" fill="#D9C49A" />
              </g>
            )}

            {/* Sleepy Zzz */}
            {pet.mood === 'sleepy' && (
              <text x="168" y="64" fontSize="18" fill="#8C7DA8" fontFamily="Georgia, serif">
                Zzz...
              </text>
            )}

            {/* Cute Companion Body & Ears */}
            {pet.species === 'bunny' && (
              <g>
                <ellipse cx="94" cy="56" rx="14" ry="42" transform="rotate(-8 94 56)" fill="#FFFDF9" stroke="#DFD5C6" strokeWidth="2" />
                <ellipse cx="94" cy="58" rx="7" ry="28" transform="rotate(-8 94 58)" fill="#F5CFD9" />
                <ellipse cx="146" cy="56" rx="14" ry="42" transform="rotate(8 146 56)" fill="#FFFDF9" stroke="#DFD5C6" strokeWidth="2" />
                <ellipse cx="146" cy="58" rx="7" ry="28" transform="rotate(8 146 58)" fill="#F5CFD9" />
                <ellipse cx="120" cy="158" rx="46" ry="42" fill="#FFFDF9" stroke="#DFD5C6" strokeWidth="2" />
                <circle cx="120" cy="108" r="42" fill="#FFFDF9" stroke="#DFD5C6" strokeWidth="2" />
                <circle cx="164" cy="176" r="14" fill="#FFFDF9" stroke="#DFD5C6" strokeWidth="2" />
              </g>
            )}

            {pet.species === 'kitten' && (
              <g>
                <polygon points="82,92 86,48 112,78" fill="#FAF0E4" stroke="#DCCBB8" strokeWidth="2" />
                <polygon points="158,92 154,48 128,78" fill="#FAF0E4" stroke="#DCCBB8" strokeWidth="2" />
                <polygon points="87,86 89,58 106,77" fill="#F3C5D2" />
                <polygon points="153,86 151,58 134,77" fill="#F3C5D2" />
                <path d="M162 172 Q196 150 184 124" stroke="#EADACA" strokeWidth="12" strokeLinecap="round" fill="none" />
                <ellipse cx="120" cy="160" rx="45" ry="40" fill="#FAF0E4" stroke="#DCCBB8" strokeWidth="2" />
                <circle cx="120" cy="110" r="41" fill="#FAF0E4" stroke="#DCCBB8" strokeWidth="2" />
              </g>
            )}

            {pet.species === 'fox' && (
              <g>
                <polygon points="78,94 84,42 114,76" fill="#E6A984" stroke="#CE8F6A" strokeWidth="2" />
                <polygon points="162,94 156,42 126,76" fill="#E6A984" stroke="#CE8F6A" strokeWidth="2" />
                <path d="M156 172 Q208 158 196 116 Q178 136 158 156" fill="#E6A984" stroke="#CE8F6A" strokeWidth="2" />
                <circle cx="195" cy="121" r="11" fill="#FFFDF9" />
                <ellipse cx="120" cy="160" rx="44" ry="40" fill="#E6A984" stroke="#CE8F6A" strokeWidth="2" />
                <ellipse cx="120" cy="165" rx="24" ry="26" fill="#FFF8EE" />
                <circle cx="120" cy="110" r="41" fill="#E6A984" stroke="#CE8F6A" strokeWidth="2" />
                <ellipse cx="120" cy="122" rx="34" ry="22" fill="#FFF8EE" />
              </g>
            )}

            {/* Facial Expressions */}
            {pet.mood === 'sleepy' || pet.mood === 'cuddled' ? (
              <g stroke="#3E3532" strokeWidth="2.4" strokeLinecap="round">
                <path d="M98 104 Q104 98 110 104" />
                <path d="M130 104 Q136 98 142 104" />
              </g>
            ) : (
              <g>
                <circle cx="104" cy="103" r="4.5" fill="#342E2B" />
                <circle cx="136" cy="103" r="4.5" fill="#342E2B" />
                <circle cx="105.5" cy="101.5" r="1.4" fill="#FFFFFF" />
                <circle cx="137.5" cy="101.5" r="1.4" fill="#FFFFFF" />
              </g>
            )}

            {/* Rosy cheeks & gentle nose/smile */}
            <ellipse cx="94" cy="114" rx="7" ry="4" fill="#F2B6C5" opacity="0.55" />
            <ellipse cx="146" cy="114" rx="7" ry="4" fill="#F2B6C5" opacity="0.55" />
            <ellipse cx="120" cy="114" rx="4.2" ry="3" fill="#D98FA4" />
            <path d="M114 121 Q120 126 126 121" stroke="#4D423E" strokeWidth="2" strokeLinecap="round" />

            {/* Accessories */}
            {pet.accessory === 'crown' && (
              <g transform="translate(120 68)">
                <path d="M-24 6 Q0 -4 24 6" stroke="#8FA68B" strokeWidth="3" fill="none" />
                <circle cx="-14" cy="2" r="5" fill="#E8B7C5" />
                <circle cx="0" cy="-1" r="5.5" fill="#D9C49A" />
                <circle cx="14" cy="2" r="5" fill="#C8BCE8" />
              </g>
            )}
            {pet.accessory === 'scarf' && (
              <path d="M88 140 Q120 154 152 140 L146 156 Q120 164 94 156 Z" fill="#C8BCE8" stroke="#A697CE" strokeWidth="1.5" />
            )}
            {pet.accessory === 'bow' && (
              <g transform="translate(120 146)">
                <ellipse cx="-10" cy="0" rx="10" ry="5.5" fill="#D9C49A" />
                <ellipse cx="10" cy="0" rx="10" ry="5.5" fill="#D9C49A" />
                <circle cx="0" cy="0" r="3.8" fill="#B5935A" />
              </g>
            )}
            {pet.accessory === 'bell' && (
              <g transform="translate(120 146)">
                <path d="M-26 -4 Q0 8 26 -4" stroke="#E8B7C5" strokeWidth="4" fill="none" />
                <circle cx="0" cy="6" r="6" fill="#E6CF9E" stroke="#B69458" strokeWidth="1.5" />
              </g>
            )}
          </svg>
        </button>

        {/* Companion Name Editor */}
        <div className="pet-name-bar">
          {editingName ? (
            <form
              className="pet-name-form"
              onSubmit={(e) => {
                e.preventDefault();
                updatePet({ name: nameDraft.trim().slice(0, 24) || 'برفی' });
                setEditingName(false);
              }}
            >
              <input
                type="text"
                className="universe-input"
                maxLength={24}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
              />
              <button type="submit" className="universe-gold-btn">
                ذخیره نام
              </button>
            </form>
          ) : (
            <div className="pet-name-display">
              <strong>{pet.name}</strong>
              <button
                type="button"
                className="universe-icon-btn"
                onClick={() => {
                  setNameDraft(pet.name);
                  setEditingName(true);
                }}
                aria-label="تغییر نام همراه"
              >
                <Edit3 size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Interactive Pet Actions */}
        <div className="pet-actions-row">
          <button
            type="button"
            className="universe-gold-btn"
            onClick={() =>
              triggerAction('happy', 'یم‌یم! بیسکویت عسلی باغ خیلی خوشمزه بود.', true)
            }
          >
            <Cookie size={15} />
            <span>خوراکی دادن ({pet.treatsGiven})</span>
          </button>
          <button
            type="button"
            className="universe-soft-btn"
            onClick={() => triggerAction('cuddled', 'صدای خُرناس آرامش میاد... خیلی دوست‌داشتنیه.')}
          >
            <Heart size={15} />
            <span>نوازش</span>
          </button>
          <button
            type="button"
            className="universe-soft-btn"
            onClick={() => triggerAction('playful', 'داره دنبال پروانه صورتی می‌دوه!')}
          >
            <Sparkles size={15} />
            <span>بازی کردن</span>
          </button>
          <button
            type="button"
            className="universe-soft-btn"
            onClick={() => triggerAction('sleepy', `${pet.name} آروم روی کوسن نرم خوابید.`)}
          >
            <Moon size={15} />
            <span>استراحت</span>
          </button>
        </div>

        {/* Accessory Picker */}
        <div className="pet-accessories-row">
          {PET_ACCESSORIES.map((acc) => (
            <button
              key={acc.id}
              type="button"
              className={`mini-option-chip ${pet.accessory === acc.id ? 'is-selected' : ''}`}
              onClick={() => updatePet({ accessory: acc.id })}
            >
              {acc.labelFa}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
export default PetHouseRealm;
