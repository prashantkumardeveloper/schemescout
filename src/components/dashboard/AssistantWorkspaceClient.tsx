"use client";

import { useState } from "react";
import { AssistantPanel } from "@/components/assistant/AssistantPanel";
import { Card, Select } from "@/components/ui/primitives";

export function AssistantWorkspaceClient({
  schemes,
  households,
}: {
  schemes: Array<{ id: string; name: string }>;
  households: Array<{ id: string; householdName: string }>;
}) {
  const [schemeId, setSchemeId] = useState<string>(schemes[0]?.id ?? "");
  const [householdId, setHouseholdId] = useState<string>(households[0]?.id ?? "");

  const selectedScheme = schemes.find((s) => s.id === schemeId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2942]">SchemeScout AI Assistant</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ask questions in English or Hindi about scheme guidelines, missing documents, or your
          deterministic eligibility explanation.
        </p>
      </div>

      <Card className="grid gap-4 p-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Scheme Context (Optional)
          </label>
          <Select value={schemeId} onChange={(e) => setSchemeId(e.target.value)}>
            <option value="">General Welfare Guidance</option>
            {schemes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Household Context (Optional)
          </label>
          <Select value={householdId} onChange={(e) => setHouseholdId(e.target.value)}>
            <option value="">None</option>
            {households.map((h) => (
              <option key={h.id} value={h.id}>
                {h.householdName}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <AssistantPanel
        schemeId={schemeId || undefined}
        schemeName={selectedScheme?.name}
        householdId={householdId || undefined}
        isAuthenticated={true}
      />
    </div>
  );
}
