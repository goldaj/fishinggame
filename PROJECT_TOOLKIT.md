# Contrôle local du manifeste WebP

Le test de référence reste `node tests/card-art-manifest.test.js`. L’adaptateur facultatif reprend les mêmes fichiers et règles du jeu pour contrôler le manifeste avec un clone local autorisé d’Agent Toolkit. Aucune dépendance du jeu ou de sa CI ne change.

| Paramètre | Valeur |
|---|---|
| Départ | `goldaj/fishinggame`, branche `main`, `8b2b3a991bbd9315f673ecd191402c6e84910fed` |
| Capacité | `webp-asset-manifest-qa`, disponible dans le référentiel privé |
| Révision vérifiée le 23 décembre 2026 | Agent Toolkit 0.11.1, `523e0e49f1f8b31658f267d4bbf9733318e4a02c` |
| Prérequis | Node.js 22+, Git, clone autorisé contenant cette révision et le module correspondant sur disque |

## Utilisation depuis la racine du jeu

```powershell
node tests/card-art-manifest.test.js
$env:AGENT_TOOLKIT_DIR = 'D:\chemin\vers\agent-toolkit'
node tools/check-card-art.cjs $env:AGENT_TOOLKIT_DIR
node --test tests/card-art-toolkit.test.cjs
```

Le chemin du clone est explicite. L’adaptateur lit le catalogue du commit épinglé, puis compare le fichier local au module de cette révision après normalisation des fins de ligne Windows. Un écart ou un accès manquant interrompt la commande. Il n’y a ni récupération automatique ni copie dans le jeu. La variable d’environnement active les comparaisons dans les tests.

Le profil charge `v201.js` comme le test historique et ne garde que les identifiants et noms du catalogue en mémoire. Il lit le manifeste, les files et les identifiants déclarés dans `trash-art.js`. Le jeu conserve ses règles de nommage, les dimensions déclarées de 256 × 256 et le passage des 500 premières cartes aux identifiants 1001 à 1004. La commande affiche un rapport JSON et renvoie un code non nul à la première erreur.

## Vérifications et limites

Le 23 décembre 2026 sous Windows avec Node.js 24.22.3 et Git 2.33.0, les 26 tests JavaScript historiques et les 37 contrôles de syntaxe du workflow Android ont réussi avant intégration. Avec accès au clone, les trois nouveaux tests passent. Sans accès, le test d’indisponibilité passe et deux comparaisons sont explicitement ignorées.

- Les deux contrôles locaux acceptent le même état du jeu. Les compteurs concordent exactement, avec 504 cartes intégrées sur 504 et aucune en attente.
- Les tests rejettent en mémoire une largeur incorrecte, un décalage des identifiants du rendu et une carte déjà intégrée remise en file. Les fichiers d’origine restent intacts.
- Le contrôle central vérifie aussi l’unicité des identifiants du catalogue et exige des fichiers WebP ordinaires. La vérification porte sur les en-têtes et les métadonnées déclarées. Elle ne décode pas les pixels, ne confirme pas la transparence réelle et ne recalcule pas les empreintes des images. Aucune recette visuelle ou sur appareil.

## Maintenance et retour arrière

Garder le profil métier ici. Toute évolution générique relève du fournisseur, puis d’une mise à jour distincte du SHA après validation des deux contrôles. Cette intégration ne modifie aucun outil central. Pour revenir au fonctionnement initial, lancer uniquement le test historique ou révoquer la PR d’intégration depuis la révision du jeu indiquée plus haut. Aucun changement de sauvegarde, d’illustration ou de version Android à annuler.
