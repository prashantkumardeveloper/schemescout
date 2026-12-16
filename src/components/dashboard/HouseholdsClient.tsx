"use client";

import { useState } from "react";
import { Home, Plus, Trash2, UserPlus, Users } from "lucide-react";
import { useApp } from "@/components/providers/LanguageProvider";
import { Badge, Button, Card, EmptyState, Input, Select } from "@/components/ui/primitives";

interface MemberItem {
  id: string;
  name: string;
  age: number;
  gender: "MALE" | "FEMALE" | "OTHER";
  occupation: string;
  education: string;
  employmentStatus: string;
  hasDisability: boolean;
  isStudent: boolean;
  isPregnantOrLactating: boolean;
  maritalStatus: string;
  relationToHead: string;
}

interface HouseholdItem {
  id: string;
  householdName: string;
  state: string;
  district: string;
  pinCode: string;
  annualIncomeRange: string;
  annualIncomeNumeric: number | null;
  areaType: "RURAL" | "URBAN";
  socialCategory: string;
  isBpl: boolean;
  members: MemberItem[];
}

export function HouseholdsClient({ initialHouseholds }: { initialHouseholds: HouseholdItem[] }) {
  const { toast } = useApp();
  const [households, setHouseholds] = useState<HouseholdItem[]>(initialHouseholds);
  const [showNewForm, setShowNewForm] = useState(false);
  const [activeMemberHouseholdId, setActiveMemberHouseholdId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // New household form state
  const [hForm, setHForm] = useState({
    householdName: "",
    state: "Bihar",
    district: "",
    pinCode: "",
    annualIncomeRange: "₹1,00,000 – ₹1,50,000",
    annualIncomeNumeric: "130000",
    areaType: "RURAL" as "RURAL" | "URBAN",
    socialCategory: "GENERAL",
    isBpl: false,
  });

  // New member form state
  const [mForm, setMForm] = useState({
    name: "",
    age: "30",
    gender: "FEMALE" as "MALE" | "FEMALE" | "OTHER",
    occupation: "",
    education: "10th Pass",
    employmentStatus: "SELF_EMPLOYED",
    hasDisability: false,
    isStudent: false,
    isPregnantOrLactating: false,
    maritalStatus: "MARRIED",
    relationToHead: "MEMBER",
  });

  async function refreshHouseholds() {
    const res = await fetch("/api/households");
    if (res.ok) {
      const data = await res.json();
      setHouseholds(data.households);
    }
  }

  async function handleCreateHousehold(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/households", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...hForm,
        annualIncomeNumeric: hForm.annualIncomeNumeric ? Number(hForm.annualIncomeNumeric) : null,
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      toast({ title: "Failed to create household", description: data.error, variant: "error" });
      return;
    }

    toast({
      title: "Household created",
      description: "Deterministic eligibility evaluated automatically.",
      variant: "success",
    });
    setShowNewForm(false);
    setHForm({
      householdName: "",
      state: "Bihar",
      district: "",
      pinCode: "",
      annualIncomeRange: "₹1,00,000 – ₹1,50,000",
      annualIncomeNumeric: "130000",
      areaType: "RURAL",
      socialCategory: "GENERAL",
      isBpl: false,
    });
    await refreshHouseholds();
  }

  async function handleAddMember(e: React.FormEvent, householdId: string) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/households/${householdId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...mForm,
        age: Number(mForm.age),
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      toast({ title: "Could not add member", description: data.error, variant: "error" });
      return;
    }

    toast({
      title: "Member added",
      description: "Household scheme eligibility refreshed.",
      variant: "success",
    });
    setActiveMemberHouseholdId(null);
    setMForm({
      name: "",
      age: "30",
      gender: "FEMALE",
      occupation: "",
      education: "10th Pass",
      employmentStatus: "SELF_EMPLOYED",
      hasDisability: false,
      isStudent: false,
      isPregnantOrLactating: false,
      maritalStatus: "MARRIED",
      relationToHead: "MEMBER",
    });
    await refreshHouseholds();
  }

  async function handleDeleteMember(householdId: string, memberId: string) {
    const res = await fetch(`/api/households/${householdId}/members/${memberId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast({ title: "Member removed", variant: "info" });
      await refreshHouseholds();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Household Profiles &amp; Members</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage family demographics, income range, location, and individual eligibility attributes.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setShowNewForm(!showNewForm)}>
          <Plus className="h-4 w-4" />
          {showNewForm ? "Close Form" : "New Household"}
        </Button>
      </div>

      {showNewForm && (
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#0F2942]">Create Household Profile</h2>
          <form onSubmit={handleCreateHousehold} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Household Name</label>
              <Input
                required
                placeholder="e.g. Verma Family – Patna"
                value={hForm.householdName}
                onChange={(e) => setHForm({ ...hForm, householdName: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">State</label>
              <Input
                required
                value={hForm.state}
                onChange={(e) => setHForm({ ...hForm, state: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">District</label>
              <Input
                required
                placeholder="e.g. Patna"
                value={hForm.district}
                onChange={(e) => setHForm({ ...hForm, district: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">6-Digit PIN Code</label>
              <Input
                required
                pattern="\d{6}"
                placeholder="800001"
                value={hForm.pinCode}
                onChange={(e) => setHForm({ ...hForm, pinCode: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Annual Income Range</label>
              <Select
                value={hForm.annualIncomeRange}
                onChange={(e) => setHForm({ ...hForm, annualIncomeRange: e.target.value })}
              >
                <option value="Below ₹1,00,000">Below ₹1,00,000</option>
                <option value="₹1,00,000 – ₹1,50,000">₹1,00,000 – ₹1,50,000</option>
                <option value="₹1,50,000 – ₹2,50,000">₹1,50,000 – ₹2,50,000</option>
                <option value="₹2,50,000 – ₹5,00,000">₹2,50,000 – ₹5,00,000</option>
                <option value="Above ₹5,00,000">Above ₹5,00,000</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Approx Annual Income (₹, optional)
              </label>
              <Input
                type="number"
                min={0}
                placeholder="Leave blank if unknown"
                value={hForm.annualIncomeNumeric}
                onChange={(e) => setHForm({ ...hForm, annualIncomeNumeric: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Area Classification</label>
              <Select
                value={hForm.areaType}
                onChange={(e) =>
                  setHForm({ ...hForm, areaType: e.target.value as "RURAL" | "URBAN" })
                }
              >
                <option value="RURAL">Rural</option>
                <option value="URBAN">Urban</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Social Category</label>
              <Select
                value={hForm.socialCategory}
                onChange={(e) => setHForm({ ...hForm, socialCategory: e.target.value })}
              >
                <option value="GENERAL">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
              </Select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={hForm.isBpl}
                  onChange={(e) => setHForm({ ...hForm, isBpl: e.target.checked })}
                  className="h-4 w-4 accent-[#059669]"
                />
                BPL Registered Household
              </label>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowNewForm(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? "Saving..." : "Save Household"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {households.length === 0 ? (
        <EmptyState
          icon={<Home className="h-6 w-6" />}
          title="No households created yet"
          description="Create your first household profile to automatically evaluate welfare scheme eligibility."
          action={
            <Button variant="secondary" onClick={() => setShowNewForm(true)}>
              <Plus className="h-4 w-4" />
              Add Household
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {households.map((h) => (
            <Card key={h.id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-[#0F2942]">{h.householdName}</h2>
                    <Badge variant="navy">{h.areaType}</Badge>
                    <Badge variant="neutral">{h.socialCategory}</Badge>
                    {h.isBpl && <Badge variant="success">BPL</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {h.district}, {h.state} – {h.pinCode} • Income: {h.annualIncomeRange}
                    {h.annualIncomeNumeric !== null
                      ? ` (₹${h.annualIncomeNumeric.toLocaleString("en-IN")})`
                      : " (Exact income unrecorded)"}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setActiveMemberHouseholdId(activeMemberHouseholdId === h.id ? null : h.id)
                  }
                >
                  <UserPlus className="h-4 w-4" />
                  Add Family Member
                </Button>
              </div>

              {activeMemberHouseholdId === h.id && (
                <form
                  onSubmit={(e) => handleAddMember(e, h.id)}
                  className="mt-4 grid gap-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 sm:grid-cols-2 lg:grid-cols-4"
                >
                  <Input
                    required
                    placeholder="Member Name"
                    value={mForm.name}
                    onChange={(e) => setMForm({ ...mForm, name: e.target.value })}
                  />
                  <Input
                    required
                    type="number"
                    min={0}
                    max={120}
                    placeholder="Age"
                    value={mForm.age}
                    onChange={(e) => setMForm({ ...mForm, age: e.target.value })}
                  />
                  <Select
                    value={mForm.gender}
                    onChange={(e) =>
                      setMForm({ ...mForm, gender: e.target.value as "MALE" | "FEMALE" | "OTHER" })
                    }
                  >
                    <option value="FEMALE">Female</option>
                    <option value="MALE">Male</option>
                    <option value="OTHER">Other</option>
                  </Select>
                  <Input
                    required
                    placeholder="Occupation (e.g. Farmer, Student)"
                    value={mForm.occupation}
                    onChange={(e) => setMForm({ ...mForm, occupation: e.target.value })}
                  />
                  <Input
                    required
                    placeholder="Education (e.g. 12th Pass)"
                    value={mForm.education}
                    onChange={(e) => setMForm({ ...mForm, education: e.target.value })}
                  />
                  <Select
                    value={mForm.employmentStatus}
                    onChange={(e) => setMForm({ ...mForm, employmentStatus: e.target.value })}
                  >
                    <option value="SELF_EMPLOYED">Self Employed</option>
                    <option value="EMPLOYED">Employed</option>
                    <option value="UNEMPLOYED">Unemployed</option>
                    <option value="STUDENT">Student</option>
                    <option value="RETIRED">Retired</option>
                  </Select>
                  <Select
                    value={mForm.maritalStatus}
                    onChange={(e) => setMForm({ ...mForm, maritalStatus: e.target.value })}
                  >
                    <option value="MARRIED">Married</option>
                    <option value="SINGLE">Single</option>
                    <option value="WIDOWED">Widowed</option>
                  </Select>
                  <Input
                    placeholder="Relation (e.g. Daughter)"
                    value={mForm.relationToHead}
                    onChange={(e) => setMForm({ ...mForm, relationToHead: e.target.value })}
                  />
                  <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-700">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={mForm.isStudent}
                        onChange={(e) => setMForm({ ...mForm, isStudent: e.target.checked })}
                      />
                      Enrolled Student
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={mForm.hasDisability}
                        onChange={(e) => setMForm({ ...mForm, hasDisability: e.target.checked })}
                      />
                      Person with Disability
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={mForm.isPregnantOrLactating}
                        onChange={(e) =>
                          setMForm({ ...mForm, isPregnantOrLactating: e.target.checked })
                        }
                      />
                      Pregnant / Lactating Mother
                    </label>
                    <div className="ml-auto flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setActiveMemberHouseholdId(null)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm" variant="secondary" disabled={loading}>
                        Save Member
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              <div className="mt-4">
                <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Users className="h-3.5 w-3.5" />
                  Family Members ({h.members.length})
                </h3>
                {h.members.length === 0 ? (
                  <p className="text-sm text-slate-500">No members added yet.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {h.members.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-start justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {m.name}{" "}
                            <span className="text-xs font-normal text-slate-500">
                              ({m.age} yrs, {m.gender})
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            {m.occupation} • {m.education}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            <Badge variant="neutral">{m.relationToHead}</Badge>
                            {m.isStudent && <Badge variant="info">Student</Badge>}
                            {m.hasDisability && <Badge variant="warning">Disability</Badge>}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteMember(h.id, m.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Remove member"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
