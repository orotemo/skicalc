import { useState, useMemo, useEffect } from "react";
import { Users, Calculator, DollarSign, Info, Share2 } from "lucide-react";

const InputField = ({
  label,
  value,
  onChange,
  prefix = "$",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
}) => (
  <div className="mb-3">
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <div className="relative">
      <span className="absolute left-3 top-2 text-gray-500">{prefix}</span>
      <input
        type="number"
        value={value === 0 ? "" : value}
        onChange={(e) => {
          const newValue = e.target.value === "" ? 0 : Number(e.target.value);
          onChange(newValue);
        }}
        placeholder="0"
        className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  </div>
);

const getInitialValue = (paramName: string, defaultValue: number): number => {
  if (typeof window === "undefined") return defaultValue;
  const params = new URLSearchParams(window.location.search);
  if (!params.has(paramName)) return defaultValue;
  const value = params.get(paramName);
  const numValue = Number(value);
  return isNaN(numValue) ? defaultValue : numValue;
};

export default function SkiVacationCalculator() {
  const [adults, setAdults] = useState(() => getInitialValue("adults", 2));
  const [kids, setKids] = useState(() => getInitialValue("kids", 2));
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  // ClubMed option
  const [clubMedPerPerson, setClubMedPerPerson] = useState(() =>
    getInitialValue("clubMed", 1500)
  );

  // SkiDeal option
  const [skiDealPerPerson, setSkiDealPerPerson] = useState(() =>
    getInitialValue("skiDeal", 800)
  );
  const [skiDealMealsPerPerson, setSkiDealMealsPerPerson] = useState(() =>
    getInitialValue("skiMeals", 200)
  );
  const [skiDealSchoolPerKid, setSkiDealSchoolPerKid] = useState(() =>
    getInitialValue("skiSchool", 300)
  );

  // Self-organized option
  const [selfFlightPerPerson, setSelfFlightPerPerson] = useState(() =>
    getInitialValue("selfFlight", 300)
  );
  const [selfGearPerPerson, setSelfGearPerPerson] = useState(() =>
    getInitialValue("selfGear", 150)
  );
  const [selfPassPerPerson, setSelfPassPerPerson] = useState(() =>
    getInitialValue("selfPass", 250)
  );
  const [selfMealsPerPerson, setSelfMealsPerPerson] = useState(() =>
    getInitialValue("selfMeals", 180)
  );
  const [selfSchoolPerKid, setSelfSchoolPerKid] = useState(() =>
    getInitialValue("selfSchool", 280)
  );
  const [selfSuitPerKid, setSelfSuitPerKid] = useState(() =>
    getInitialValue("selfSuit", 100)
  );
  const [selfCarRental, setSelfCarRental] = useState(() =>
    getInitialValue("selfCar", 400)
  );
  const [selfChalet, setSelfChalet] = useState(() =>
    getInitialValue("selfChalet", 1200)
  );

  // Update URL when state changes
  useEffect(() => {
    const params = new URLSearchParams();

    params.set("adults", adults.toString());
    params.set("kids", kids.toString());
    params.set("clubMed", clubMedPerPerson.toString());
    params.set("skiDeal", skiDealPerPerson.toString());
    params.set("skiMeals", skiDealMealsPerPerson.toString());
    params.set("skiSchool", skiDealSchoolPerKid.toString());
    params.set("selfFlight", selfFlightPerPerson.toString());
    params.set("selfGear", selfGearPerPerson.toString());
    params.set("selfPass", selfPassPerPerson.toString());
    params.set("selfMeals", selfMealsPerPerson.toString());
    params.set("selfSchool", selfSchoolPerKid.toString());
    params.set("selfSuit", selfSuitPerKid.toString());
    params.set("selfCar", selfCarRental.toString());
    params.set("selfChalet", selfChalet.toString());

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, "", newUrl);
  }, [
    adults,
    kids,
    clubMedPerPerson,
    skiDealPerPerson,
    skiDealMealsPerPerson,
    skiDealSchoolPerKid,
    selfFlightPerPerson,
    selfGearPerPerson,
    selfPassPerPerson,
    selfMealsPerPerson,
    selfSchoolPerKid,
    selfSuitPerKid,
    selfCarRental,
    selfChalet,
  ]);

  const totalPeople = adults + kids;

  const calculations = useMemo(() => {
    // ClubMed: everything included
    const clubMedTotal = clubMedPerPerson * totalPeople;

    // SkiDeal: base + meals + school for kids
    const skiDealTotal =
      skiDealPerPerson * totalPeople +
      skiDealMealsPerPerson * totalPeople +
      skiDealSchoolPerKid * kids;

    // Self-organized: sum of all components
    const selfTotal =
      selfFlightPerPerson * totalPeople +
      selfGearPerPerson * totalPeople +
      selfPassPerPerson * totalPeople +
      selfMealsPerPerson * totalPeople +
      selfSchoolPerKid * kids +
      selfSuitPerKid * kids +
      selfCarRental +
      selfChalet;

    return {
      clubMed: {
        total: clubMedTotal,
        perPerson: clubMedTotal / totalPeople,
      },
      skiDeal: {
        total: skiDealTotal,
        perPerson: skiDealTotal / totalPeople,
      },
      self: {
        total: selfTotal,
        perPerson: selfTotal / totalPeople,
      },
    };
  }, [
    adults,
    kids,
    clubMedPerPerson,
    skiDealPerPerson,
    skiDealMealsPerPerson,
    skiDealSchoolPerKid,
    selfFlightPerPerson,
    selfGearPerPerson,
    selfPassPerPerson,
    selfMealsPerPerson,
    selfSchoolPerKid,
    selfSuitPerKid,
    selfCarRental,
    selfChalet,
  ]);

  const cheapest = useMemo(() => {
    const options = [
      { name: "ClubMed", total: calculations.clubMed.total },
      { name: "SkiDeal", total: calculations.skiDeal.total },
      { name: "Self-Organized", total: calculations.self.total },
    ];
    return options.reduce((min, opt) => (opt.total < min.total ? opt : min));
  }, [calculations]);

  const ResultCard = ({
    title,
    total,
    perPerson,
    isCheapest,
    color,
  }: {
    title: string;
    total: number;
    perPerson: number;
    isCheapest: boolean;
    color: string;
  }) => (
    <div
      className={`p-6 rounded-xl ${
        isCheapest ? "ring-4 ring-green-500 bg-green-50" : "bg-white"
      } shadow-lg`}
    >
      {isCheapest && (
        <div className="text-green-600 font-bold text-sm mb-2">
          ✓ BEST VALUE
        </div>
      )}
      <h3 className={`text-xl font-bold mb-4 ${color}`}>{title}</h3>
      <div className="space-y-2">
        <div className="text-3xl font-bold text-gray-900">
          ${total.toFixed(0)}
        </div>
        <div className="text-sm text-gray-600">Total cost</div>
        <div className="pt-3 border-t border-gray-200">
          <div className="text-lg font-semibold text-gray-700">
            ${perPerson.toFixed(0)}
          </div>
          <div className="text-xs text-gray-500">per person</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-2">
            <h1 className="text-4xl font-bold text-gray-900">
              ⛷️ Ski Vacation Comparator
            </h1>
            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </div>
          <p className="text-gray-600">
            Compare costs across different ski vacation packages
          </p>
        </div>

        {/* Group Size */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Group Size
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Adults"
              value={adults}
              onChange={setAdults}
              prefix="👤"
            />
            <InputField
              label="Kids"
              value={kids}
              onChange={setKids}
              prefix="👶"
            />
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="text-sm font-medium text-blue-900">
              Total: {totalPeople} people ({adults} adults, {kids} kids)
            </div>
          </div>
        </div>

        {/* Input Sections */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* ClubMed */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-purple-600 mb-4">
              ClubMed Style
            </h2>
            <p className="text-sm text-gray-600 mb-4">All-inclusive package</p>
            <InputField
              label="Price per person (all included)"
              value={clubMedPerPerson}
              onChange={setClubMedPerPerson}
            />
            <div className="text-xs text-gray-500 mt-2">
              Includes: flights, gear, ski school, meals, accommodation
            </div>
          </div>

          {/* SkiDeal */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-blue-600 mb-4">
              SkiDeal Style
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Partial package + extras
            </p>
            <InputField
              label="Base price per person"
              value={skiDealPerPerson}
              onChange={setSkiDealPerPerson}
            />
            <div className="text-xs text-gray-500 mb-3">
              Includes: flights, transfer, gear
            </div>
            <InputField
              label="Meals per person"
              value={skiDealMealsPerPerson}
              onChange={setSkiDealMealsPerPerson}
            />
            <InputField
              label="Ski school per kid"
              value={skiDealSchoolPerKid}
              onChange={setSkiDealSchoolPerKid}
            />
          </div>

          {/* Self-Organized */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xl font-bold text-green-600">
                Self-Organized
              </h2>
              <Info
                className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-pointer"
                onClick={() => setShowInfoModal(true)}
              />
            </div>
            <p className="text-sm text-gray-600 mb-4">Build your own</p>

            <div className="space-y-1">
              <div className="text-sm font-bold text-gray-800 mt-4 mb-3 uppercase tracking-wide border-b border-gray-200 pb-1">
                Per Person:
              </div>
              <InputField
                label="Flight"
                value={selfFlightPerPerson}
                onChange={setSelfFlightPerPerson}
              />
              <InputField
                label="Gear rental"
                value={selfGearPerPerson}
                onChange={setSelfGearPerPerson}
              />
              <InputField
                label="Ski pass"
                value={selfPassPerPerson}
                onChange={setSelfPassPerPerson}
              />
              <InputField
                label="Meals"
                value={selfMealsPerPerson}
                onChange={setSelfMealsPerPerson}
              />

              <div className="text-sm font-bold text-gray-800 mt-4 mb-3 uppercase tracking-wide border-b border-gray-200 pb-1">
                Per Kid:
              </div>
              <InputField
                label="Ski school"
                value={selfSchoolPerKid}
                onChange={setSelfSchoolPerKid}
              />
              <InputField
                label="Ski suit"
                value={selfSuitPerKid}
                onChange={setSelfSuitPerKid}
              />

              <div className="text-sm font-bold text-gray-800 mt-4 mb-3 uppercase tracking-wide border-b border-gray-200 pb-1">
                Shared:
              </div>
              <InputField
                label="Car rental"
                value={selfCarRental}
                onChange={setSelfCarRental}
              />
              <InputField
                label="Chalet"
                value={selfChalet}
                onChange={setSelfChalet}
              />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Calculator className="w-6 h-6" />
            Cost Comparison
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <ResultCard
              title="ClubMed Style"
              total={calculations.clubMed.total}
              perPerson={calculations.clubMed.perPerson}
              isCheapest={cheapest.name === "ClubMed"}
              color="text-purple-600"
            />
            <ResultCard
              title="SkiDeal Style"
              total={calculations.skiDeal.total}
              perPerson={calculations.skiDeal.perPerson}
              isCheapest={cheapest.name === "SkiDeal"}
              color="text-blue-600"
            />
            <ResultCard
              title="Self-Organized"
              total={calculations.self.total}
              perPerson={calculations.self.perPerson}
              isCheapest={cheapest.name === "Self-Organized"}
              color="text-green-600"
            />
          </div>
        </div>

        {/* Savings Info */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-6 h-6" />
            <h3 className="text-xl font-bold">Best Value Found</h3>
          </div>
          <p className="text-lg">
            <span className="font-bold">{cheapest.name}</span> is the most
            economical option at ${cheapest.total.toFixed(0)}
          </p>
          {cheapest.name !== "ClubMed" && (
            <p className="text-sm mt-1 opacity-90">
              Saves ${(calculations.clubMed.total - cheapest.total).toFixed(0)}{" "}
              compared to ClubMed
            </p>
          )}
        </div>

        {/* Info Modal */}
        {showInfoModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">
                  Cost Calculation Explained
                </h3>
                <button
                  onClick={() => setShowInfoModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-3 text-sm text-gray-600">
                <div>
                  <div className="font-semibold text-green-600">
                    Per Person costs
                  </div>
                  <div>
                    Applied to all {adults + kids} people (adults + kids)
                  </div>
                  <div className="text-xs text-gray-500">
                    Flight, Gear rental, Ski pass, Meals
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-blue-600">
                    Per Kid costs
                  </div>
                  <div>Applied only to {kids} kids</div>
                  <div className="text-xs text-gray-500">
                    Ski school, Ski suit
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-purple-600">
                    Shared costs
                  </div>
                  <div>One-time cost for the whole group</div>
                  <div className="text-xs text-gray-500">
                    Car rental, Chalet
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Share Modal */}
        {showShareModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">
                  Share Your Calculation
                </h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-3">
                <a
                  href={`https://wa.me/?text=Check out this ski vacation cost comparison: ${encodeURIComponent(
                    window.location.href
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
                  </svg>
                  Share via WhatsApp
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                    window.location.href
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  Share on Facebook
                </a>
                <a
                  href={`sms:?&body=Check out this ski vacation cost comparison: ${encodeURIComponent(
                    window.location.href
                  )}`}
                  className="flex items-center gap-3 p-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
                  </svg>
                  Share via Text Message
                </a>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Link copied to clipboard!");
                  }}
                  className="flex items-center gap-3 p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors w-full"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
                  </svg>
                  Copy Link
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
