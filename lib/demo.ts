import { readStore, writeStore, Store } from './storage';

// sha256("admin123")
const DEMO_HASH = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9';

export function ensureDemoData() {
  const store = readStore();
  if (store.formations.length > 0) return;

  const demo: Store = {
    settings: { adminUser: 'admin@impacthub', adminPassHash: DEMO_HASH },
    formations: [
      { id: 'F001', titre: 'Biosécurité en aviculture', prix: 10000, actif: true },
      { id: 'F002', titre: 'Tout savoir sur la Laitue', prix: 10000, actif: true },
      { id: 'F003', titre: 'Initiation à la pâtisserie artisanale', prix: 15000, actif: false },
    ],
    ambassadeurs: [
      {
        id: 'A001',
        nom: 'Ambassadeur A',
        code: 'IMA-A1',
        reductions: [
          { formationId: 'F001', type: 'taux', valeur: 10 },
          { formationId: 'F002', type: 'montant', valeur: 2000 },
        ],
      },
    ],
    inscriptions: [],
  };
  writeStore(demo);
}
