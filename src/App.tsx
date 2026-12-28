/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppShell } from './components/AppShell';
import { PulseProvider, usePulse } from './context/PulseContext';
import { ActiveWorkout } from './screens/ActiveWorkout';
import { HomeDashboard } from './screens/HomeDashboard';
import { MuscleRecovery } from './screens/MuscleRecovery';
import { NutritionBuilder } from './screens/NutritionBuilder';
import { ProgressAnalytics } from './screens/ProgressAnalytics';
import { UtilityTools } from './screens/UtilityTools';

function ScreenRouter() {
  const { activeScreen } = usePulse();

  switch (activeScreen) {
    case 'home':
      return <HomeDashboard />;
    case 'workout':
      return <ActiveWorkout />;
    case 'nutrition':
      return <NutritionBuilder />;
    case 'progress':
      return <ProgressAnalytics />;
    case 'tools':
      return <UtilityTools />;
    case 'recovery':
      return <MuscleRecovery />;
    default:
      return <HomeDashboard />;
  }
}

export default function App() {
  return (
    <PulseProvider>
      <AppShell>
        <ScreenRouter />
      </AppShell>
    </PulseProvider>
  );
}
