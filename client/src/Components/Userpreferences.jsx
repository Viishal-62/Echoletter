import React, { useState, useEffect, useRef } from "react";
import { useUserPreferencesStore } from "../Apicalls/useApicalls.js";
import {
  Check,
  Pencil,
  Save,
  Mic,
  Languages,
  Calendar,
  Tag,
  ChevronDown,
  Play,
  Loader,
  Pause
} from "lucide-react";
import {languageDummyText} from "../../dummy.js"

//sample audio play
// async function streamSampleAudio() {
//  try {
//    const response = await fetch("http://localhost:3000/user/sample_audio", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ text: "Hello there!", voiceId: "en-US-Ken" }),
//   });

//   const audioBlob = await response.blob();
//   console.log("response", response)
//   const audioUrl = URL.createObjectURL(audioBlob);
//   const audio = new Audio(audioUrl);
//   audio.play();
//  } catch (error) {
//     console.error("error while sample streaming audio", error)
//  }
// }



const CustomDropdown = ({ label, options, selectedValue, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    onSelect(option);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-600 mb-1">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-white text-left p-2.5 border border-gray-300 rounded-lg flex justify-between items-center focus:ring-2 focus:ring-fuchsia-500 focus:border-fuchsia-500"
      >
        <span>{selectedValue}</span>
        <ChevronDown
          className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
            isOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
          {options.map((option) => (
            <div
              key={option}
              onClick={() => handleSelect(option)}
              className={`p-2.5 text-sm cursor-pointer hover:bg-fuchsia-50 ${
                selectedValue === option
                  ? "bg-fuchsia-100 text-fuchsia-800 font-semibold"
                  : "text-gray-800"
              }`}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const UserPreferencesForm = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [deliveryFrequency, setDeliveryFrequency] = useState("Daily");
  const [sendEmailInLanguage, setSendEmailInLanguage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [playingState, setPlayingState] = useState({
    id: null,
    status: "idle"
  })
  const audioRef = useRef(null);

  const languageVoiceMap = {
    English: [
      { voice_id: "en-US-ken", style: "Conversational", gender: "Male" },
      {
        voice_id: "en-UK-juliet",
        style: "Conversational",
        multiNativeLocale: "en-US",
        gender: "Female",
      },
    ],
    Hindi: [
      {
        voice_id: "en-US-naomi",
        style: "Conversational",
        multiNativeLocale: "hi-IN",
        gender: "Female",
      },
    ],
    Marathi: [
      {
        voice_id: "en-US-carter",
        style: "Conversational",
        multiNativeLocale: "mr-IN",
        gender: "Male",
      },
    ],
    Malayalam: [
      {
        voice_id: "en-US-maverick",
        style: "Narration",
        multiNativeLocale: "ml-IN",
        gender: "Male",
      },
    ],
    Bengali: [
      {
        voice_id: "en-US-carter",
        style: "Conversational",
        multiNativeLocale: "bn-IN",
        gender: "Male",
      },
    ],
    Tamil: [
      {
        voice_id: "en-US-carter",
        style: "Conversational",
        multiNativeLocale: "ta-IN",
        gender: "Male",
      },
    ],
    Punjabi: [
      {
        voice_id: "bn-IN-anwesha",
        style: "General",
        multiNativeLocale: "pa-IN",
        gender: "Female",
      },
      {
        voice_id: "it-IT-lorenzo",
        style: "Conversational",
        multiNativeLocale: "pa-IN",
        gender: "Male",
      },
    ],
  };

  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [selectedVoice, setSelectedVoice] = useState(
    languageVoiceMap["English"][0]
  );

  const categories = [
    { name: "Technology", desc: "Latest tech news and innovations." },
    { name: "Business", desc: "Business trends and market updates." },
    { name: "Sports", desc: "Sports news and highlights." },
    { name: "Entertainment", desc: "Movies, TV, and celebrity news." },
    { name: "Science", desc: "Scientific discoveries and research." },
    { name: "Health", desc: "Health and wellness updates." },
    { name: "Politics", desc: "Political news and current events." },
    { name: "Environment", desc: "Climate and environmental news." },
  ];

  const frequencies = [
    { name: "Daily", desc: "Every Day" },
    { name: "Weekly", desc: "Once a week" },
  ];

  const getRandomCategories = () => {
    const shuffled = [...categories].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3).map((cat) => cat.name);
  };

  const { setPreferences, getPreferences, preferences } =
    useUserPreferencesStore();

  const hasPreferences =
    preferences &&
    (preferences.topics?.length > 0 ||
      preferences.frequency ||
      preferences.language ||
      preferences.voicePreference);

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        setInitialLoading(true);
        await getPreferences();
      } catch (error) {
        console.error("Error fetching preferences:", error);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  useEffect(() => {
    if (!initialLoading) {
      if (hasPreferences) {
        setSelectedCategories(preferences.topics || []);
        setDeliveryFrequency(preferences.frequency || "Weekly");
        setSelectedLanguage(preferences.language || "English");
        setSendEmailInLanguage(preferences.newsInLanguage || false);

        if (preferences.voicePreference) {
          const voice = preferences.voicePreference;
          const languageVoices =
            languageVoiceMap[preferences.language] ||
            languageVoiceMap["English"];
          const matchedVoice =
            languageVoices.find((v) => v.voice_id === voice.voice_id) ||
            languageVoices[0];
          setSelectedVoice(matchedVoice);
        } else {
          setSelectedVoice(
            languageVoiceMap[preferences.language || "English"][0]
          );
        }

        setIsEditing(false);
      } else {
        setSelectedCategories(getRandomCategories());
        setDeliveryFrequency("Daily");
        setSelectedLanguage("English");
        setSelectedVoice(languageVoiceMap["English"][0]);
        setSendEmailInLanguage(false);
        setIsEditing(true);
      }
    }
  }, [preferences, initialLoading]);

  //handle playing sample audio 
  const handlePlaySample = async (voiceId, language) => {
    if(audioRef.current){
      audioRef.current.pause();
    }
    if(playingState.status === "playing" && playingState.id === voiceId){
      setPlayingState({id: null, status: "idle"})
      return;
    }
    try {
      setPlayingState({ id: voiceId, status: "loading" });
      const text =
        languageDummyText[language] || languageDummyText["English"];

      const response = await fetch("http://localhost:3000/user/sample_audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voiceId }),
      });

      if (!response.ok) throw new Error("Failed to fetch audio");

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.play();
      setPlayingState({ id: voiceId, status: "playing" });

      // When audio finishes, reset the state
      audio.onended = () => {
        setPlayingState({ id: null, status: "idle" });
      }
    } catch (error) {
       console.error("Error while streaming sample audio", error);
      setPlayingState({ id: null, status: "idle" });
    }
  }

  const toggleCategory = (categoryName) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryName)
        ? prev.filter((c) => c !== categoryName)
        : [...prev, categoryName]
    );
  };

  const PreferenceItem = ({ icon, label, value }) => (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center text-sm font-semibold text-gray-500 mb-2">
        {icon}
        <span className="ml-2">{label}</span>
      </div>
      <p className="text-gray-800 font-medium break-words">{value}</p>
    </div>
  );

  

  const handleSave = async () => {
    try {
      setLoading(true);
      const { gender, ...withoutGender } = selectedVoice;
      const payload = {
        topics: selectedCategories,
        frequency: deliveryFrequency,
        language: selectedLanguage,
        voicePreference: withoutGender,
        newsInLanguage: sendEmailInLanguage,
      };

      await setPreferences(payload);
      setIsEditing(false);
    } catch (error) {
      console.error("Error in handleSave:", error);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="bg-gray-50 p-6 sm:p-8 rounded-xl border border-gray-200 h-full flex flex-col items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-fuchsia-500 mb-4" />
        <p className="text-gray-600">Loading your preferences...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 p-6 sm:p-8 rounded-xl border border-gray-200 h-full flex flex-col">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h3 className="text-xl font-bold font-heading text-gray-800">
            Customize Your Briefing
          </h3>
          
          <p className="text-gray-500 mt-1 text-sm">
            {hasPreferences
              ? "Your current preferences are shown below."
              : "Set up your preferences to get personalized content."}
          </p>
        </div>
        <button
          onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
          className="flex-shrink-0 flex items-center space-x-2 text-sm font-semibold py-2 px-4 rounded-lg transition-colors duration-300 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700"
        >
          {isEditing ? (
            loading ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )
          ) : (
            <Pencil className="w-4 h-4" />
          )}
          <span>{isEditing ? "Save" : "Edit"}</span>
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-8 overflow-y-auto -mr-2 pr-2 flex-grow">
          {/* Categories */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-4">
              Choose Your Categories
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((cat) => {
                const isSelected = selectedCategories.includes(cat.name);
                return (
                  <button
                    key={cat.name}
                    onClick={() => toggleCategory(cat.name)}
                    className={`text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                      isSelected
                        ? "border-fuchsia-500 bg-fuchsia-50"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start">
                      <div
                        className={`mt-1 mr-3 flex-shrink-0 w-5 h-5 rounded-md flex items-center justify-center ${
                          isSelected ? "bg-fuchsia-500" : "bg-gray-200"
                        }`}
                      >
                        {isSelected && (
                          <Check
                            className="w-3.5 h-3.5 text-white"
                            strokeWidth={3}
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          {cat.name}
                        </p>
                        <p className="text-sm text-gray-500">{cat.desc}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language & Voice */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-4">
              Language & Voice
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CustomDropdown
                label="Language"
                options={Object.keys(languageVoiceMap)}
                selectedValue={selectedLanguage}
                onSelect={(lang) => {
                  setSelectedLanguage(lang);
                  setSelectedVoice(languageVoiceMap[lang][0]);
                }}
              />

              <div className="space-y-2">
                {languageVoiceMap[selectedLanguage]?.map((v) => (
                  <div
                    key={v.voice_id}
                    className={`flex items-center justify-between p-2 border rounded-lg cursor-pointer ${
                      selectedVoice.voice_id === v.voice_id
                        ? "border-fuchsia-500 bg-fuchsia-50"
                        : "border-gray-200"
                    }`}
                    onClick={() => setSelectedVoice(v)}
                  >
                    <div>
                      {v.voice_id} ({v.gender})
                    </div>
                    <button
                      type="button"
                      className="p-1 text-gray-600 hover:text-fuchsia-500"
                      onClick={(e) => {
                        e.stopPropagation();
                         handlePlaySample(v.voice_id, selectedLanguage);
                      }}
                    >
                     {playingState.id === v.voice_id &&
                      playingState.status === "loading" ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : playingState.id === v.voice_id &&
                        playingState.status === "playing" ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))}

                <div className="flex items-center mt-4 space-x-2">
                  <label className="text-gray-700 font-medium text-sm">
                    Send Email in Selected Language
                  </label>
                  <button
                    type="button"
                    onClick={() => setSendEmailInLanguage(!sendEmailInLanguage)}
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${
                      sendEmailInLanguage
                        ? "bg-fuchsia-500 justify-end"
                        : "bg-gray-300 justify-start"
                    }`}
                  >
                    <div className="w-4 h-4 bg-white rounded-full shadow-md"></div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Frequency */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-4">
              Delivery Frequency
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {frequencies.map((freq) => {
                const isSelected = deliveryFrequency === freq.name;
                return (
                  <button
                    key={freq.name}
                    onClick={() => setDeliveryFrequency(freq.name)}
                    className={`text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                      isSelected
                        ? "border-fuchsia-500 bg-fuchsia-50"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`mr-3 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected ? "border-fuchsia-500" : "border-gray-300"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-2.5 h-2.5 bg-fuchsia-500 rounded-full"></div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          {freq.name}
                        </p>
                        <p className="text-sm text-gray-500">{freq.desc}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
          <PreferenceItem
            icon={<Tag className="w-4 h-4" />}
            label="Categories"
            value={
              selectedCategories.length > 0
                ? selectedCategories.join(", ")
                : "No categories selected"
            }
          />
          <PreferenceItem
            icon={<Calendar className="w-4 h-4" />}
            label="Frequency"
            value={deliveryFrequency}
          />
          <PreferenceItem
            icon={<Languages className="w-4 h-4" />}
            label="Language"
            value={selectedLanguage}
          />
          <PreferenceItem
            icon={<Mic className="w-4 h-4" />}
            label="Voice"
            value={`${selectedVoice.voice_id} (${selectedVoice.gender})`}
          />
          <PreferenceItem
            icon={<Languages className="w-4 h-4" />}
            label="Email in Language"
            value={sendEmailInLanguage ? "Yes" : "No"}
          />
        </div>
      )}
    </div>
  );
};
