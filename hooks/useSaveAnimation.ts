'use client';

import { useState } from 'react';

export function useSaveAnimation() {
    const [isSaving, setIsSaving] = useState(false);

    function triggerSave() {
        setIsSaving(true);
        setTimeout(() => setIsSaving(false), 600);
    }

    return { isSaving, triggerSave };
}
