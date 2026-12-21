# Verona Vertical Slice — Build Spec

Version 1 · 2026-12-21 · Hyeri (with Claude)
Target codebase: `kp-litfac24/literary-kingdoms` (React 19, TypeScript, Vite 8, localStorage). Codebase facts below come from Game Maker's integration response (verona-integration-response.md, same folder).

## 1. Goal and scope

Build the opening of the Verona campaign, a *Romeo and Juliet* starter quest, inside The Literary Kingdoms.

**In scope (this build):**
- Verona Intro: Prologue parchment, Professor Aria, Honor/Defiance choice, Aria's first letter.
- Mission 1, "Meet Juliet": 13 screens total including the intro (scenario in section 7).
- A reusable story engine that plays mission JSON files.
- Helix, skills and campaign progress saved in the player state.
- Juliet card unlock and the Pilgrim skill on Mission 1 clear.

**Out of scope (later builds):** Mission 2 (zombie tutorial), Professor Arden, Queen Mab boss, recruits other than Juliet, Examine Mind, villain path, new artwork (use existing monogram fallback from `src/ui/Insignia.tsx`).

## 2. Concept in brief

The Prologue reveals that the lovers will die, then the ending fades: "The ending is not yet written. The quill is yours." The player, as Romeo, tries to rewrite it. Professor Aria (master of air, wisdom and justice) guides Romeo and sends every mission as a letter. Romeo's nature is a double helix of two strands, **Honor** (doing what is right, or what people believe is right) and **Defiance** (breaking rules for a goal he believes is noble), held in an unstable balance. Queen Mab, the dream-bringer from Mercutio's speech, is the hidden villain; her first move is planting fake Juliets at the Capulet feast.

## 3. Integration decisions (agreed with Game Maker's answers)

1. **Onboarding order:** first-time players start with the Verona Intro and Mission 1. After Mission 1 clears, trigger the existing Talking Quill club sorting (`QuillModal`). Returning players reach Verona from a "Verona" gate on Home. The intro offers "Later" so it never blocks the app.
2. **Aria is an independent sender:** `senderId: 'prof-aria'`, delivered even when `clubId === null`. Aria's mission letters go into the existing Mailbox.
3. **Letters:** add optional `tag?: string` (value `'Verona'`) and `campaignId?: string` to the letter type. Mission letters are a new kind or reuse `'episode'`; choose the cleanest option and document it.
4. **Player state** (`src/types.ts`, hydrate defaults in `ensureCatalog()`; keep `version: 1` so saves remain compatible):
   ```ts
   helix?: { honor: number; defiance: number };   // 0–100 each, default 50/50
   skills?: string[];                              // e.g. ['examine', 'masque']
   campaigns?: { verona?: VeronaProgress };
   interface VeronaProgress {
     introDone: boolean;
     currentMissionId: string | null;
     currentScreenId: string | null;              // resume point
     clearedMissions: string[];
     hp: number;                                   // default 3
   }
   ```
5. **Cards:** add Juliet to `CARD_DEFS` and `NGRAM_LEVELS`, extend 인물 이해 thresholds past 22, and add `{ type: 'campaign', missionId }` to `UnlockRule` in `refreshUnlocks()`. Juliet unlocks when `verona-m1` clears.
6. **Visit & Converse:** pass `state.campaigns?.verona` and `state.helix` into `mailboxContinuity()` so Juliet can mention how Romeo found her (one scripted line per helix lean is enough for now).
7. **Commonplace Book / Exam Hall:** each learned skill word is logged with its Shakespeare line (Game Maker's suggestion). If either system is not ready, store the data and skip the UI.

## 4. Story engine

One component plays a mission JSON file, screen by screen. Lazy-load each mission file.

**Screen types:**

| type | Purpose | Player action |
| --- | --- | --- |
| `narration` | Text, speaker, optional cinematic note | Tap to continue |
| `dialogue` | Speaker line plus 2–3 choices; choices may shift the helix or show an Aria hint | Choose |
| `letter` | Aria's letter in Mailbox style | Accept |
| `skill` | Use a skill (examine an object, pass a gate, scan targets) | Use skill / choose target |
| `cleared` | Mission result, rewards, next letter | Continue |

**Text layers:** every line is `{ original?, modernEn?, ko, source? }`. `original` holds Shakespeare's line or new game English text; `source` is the act and scene (e.g. `"1.1"`).

**Layer order by English Proficiency** (Game Maker's proposal, adopted as default; Hyeri may revise):
- Lv. 1–9: Korean shown first, skill words highlighted; tap for modern English, tap again for original.
- Lv. 10+: original shown first; tap for modern English, tap again for Korean.

**UI rules:**
- 2–4 lines of text per screen, fixed bottom action bar, thumb-friendly.
- Compact twin-strand Helix indicator in the mission header (Honor and Defiance as two intertwined strands; the dominant one glows brighter).
- Skill belt showing owned skills: English word, Korean meaning, one-line effect; tapping a skill plays its source line.
- Use the existing parchment Mailbox look for letters.

## 5. Rules

- **Helix:** starts 50/50. The intro choice sets 60/40 toward the chosen strand. Each helix choice in a mission moves the chosen strand +10 and the other −10, clamped 0–100. Mutation events and "Tragic Equilibrium" are later features; store values only.
- **Skills:** a `skill` screen with `requires` blocks progress until the player owns the skill. If missing, show the hint text and keep the player on the screen.
- **Scan (Screen 12):** a wrong choice costs 1 HP and the player retries; HP never drops below 1 in this mission (tutorial). Correct choice clears the stage.
- **Resume:** save `currentScreenId` after every screen so the player can resume.
- **Rewards on Mission 1 clear:** 50 XP (or the nearest existing XP convention), skill `pilgrim`, Juliet card unlock, Aria's reply letter in Mailbox.

## 6. Skills in this build

| id | English | Korean | Earned | Effect |
| --- | --- | --- | --- | --- |
| examine | Examine | 살펴보다 | Screen 8 | Inspect objects and people closely |
| masque | Masque | 가면무도회 | Screen 9 | Disguise at a party |
| torch | Torch | 횃불 | Screen 10 | Light up a dark hall; evolves into Examine Body |
| examine-body | Examine Body | 몸 살피기 | Screen 12 | See a being's true identity |
| pilgrim | Pilgrim | 순례자 | Mission 1 clear | Unlocks Mission 3 (shared sonnet), later build |

## 7. Content: Intro and Mission 1 (13 screens)

Provide this as `src/data/missions/verona-m1.json` (or the project's preferred path). Field names may be adapted to the engine; the text must stay as written.

```json
{
  "id": "verona-m1",
  "kingdom": "verona",
  "title": { "original": "Meet Juliet", "ko": "줄리엣을 만나라" },
  "screens": [
    {
      "id": "s1", "type": "narration", "speaker": "Chorus",
      "note": "A parchment unrolls over a dark Verona skyline; a voice reads the Prologue.",
      "lines": [{
        "original": "Two households, both alike in dignity, / In fair Verona, where we lay our scene,",
        "modernEn": "Two families, equally noble, in beautiful Verona, where our story takes place.",
        "ko": "품위가 똑같은 두 가문이, 우리 이야기의 무대인 아름다운 베로나에 있었으니.",
        "source": "Prologue"
      }]
    },
    {
      "id": "s2", "type": "narration", "speaker": "Chorus",
      "note": "This line glows red, then the ink fades away.",
      "lines": [
        {
          "original": "A pair of star-cross'd lovers take their life;",
          "modernEn": "Two lovers, unlucky from birth, take their own lives.",
          "ko": "불운한 별 아래 태어난 두 연인이 스스로 목숨을 끊는다.",
          "source": "Prologue"
        },
        {
          "original": "The ending is not yet written. The quill is yours.",
          "ko": "결말은 아직 쓰이지 않았다. 깃펜은 당신의 것이다.",
          "speaker": "Narrator"
        }
      ],
      "action": { "label": { "original": "Begin", "ko": "시작" } }
    },
    {
      "id": "s3", "type": "narration", "speaker": "Professor Aria",
      "note": "Aria steps out of a gust of wind, holding a sealed letter.",
      "lines": [{
        "original": "I am Aria, your professor. I will write to you, and you will answer with your actions.",
        "ko": "나는 너의 교수 아리아다. 내가 편지를 쓰면, 너는 행동으로 답하게 될 것이다."
      }]
    },
    {
      "id": "s4", "type": "dialogue", "speaker": "Professor Aria",
      "note": "Two glowing strands twist around each other; two cards appear.",
      "line": {
        "original": "Every story begins with who you are. Choose.",
        "ko": "모든 이야기는 네가 누구인지에서 시작된다. 골라라."
      },
      "choices": [
        {
          "id": "honor",
          "text": { "original": "Honor", "ko": "명예", "modernEn": "Doing what is right, or what people believe is right." },
          "helixSet": { "honor": 60, "defiance": 40 },
          "result": {
            "original": "I keep my name, though names have bred this hate.",
            "ko": "이름이 이 증오를 낳았어도, 나는 내 이름을 지킨다."
          }
        },
        {
          "id": "defiance",
          "text": { "original": "Defiance", "ko": "거역", "modernEn": "Breaking the rules for a goal you believe is noble." },
          "helixSet": { "honor": 40, "defiance": 60 },
          "result": {
            "original": "I'll break the law of stars to change my fate.",
            "ko": "내 운명을 바꾸기 위해 별의 법이라도 깨뜨리리라."
          }
        }
      ],
      "resultNote": "The quill writes the chosen fate verse."
    },
    {
      "id": "s5", "type": "letter", "from": "prof-aria", "tag": "Verona",
      "body": {
        "original": "Romeo, a young man who sighs all night learns nothing. Go out and look at the world with open eyes. Your mission: meet Juliet. — A.",
        "ko": "로미오, 밤새 한숨만 쉬는 젊은이는 아무것도 배우지 못한다. 밖으로 나가 눈을 뜨고 세상을 보아라. 너의 임무: 줄리엣을 만나라. — A."
      },
      "action": { "label": { "original": "Accept", "ko": "수락" } }
    },
    {
      "id": "s6", "type": "narration", "speaker": "Prince Escalus",
      "note": "Short cinematic: Capulet and Montague servants fight in the street; the Prince arrives.",
      "lines": [{
        "original": "If ever you disturb our streets again, / Your lives shall pay the forfeit of the peace.",
        "modernEn": "If you fight in our streets again, you will pay with your lives.",
        "ko": "다시 한 번 거리를 어지럽히면, 그 대가는 너희의 목숨이 될 것이다.",
        "source": "1.1"
      }]
    },
    {
      "id": "s7", "type": "dialogue", "speaker": "Benvolio",
      "line": {
        "original": "What sadness lengthens Romeo's hours?",
        "modernEn": "What sadness makes your days feel so long?",
        "ko": "무슨 슬픔이 로미오의 시간을 그리도 길게 하는가?",
        "source": "1.1"
      },
      "choices": [
        {
          "id": "short",
          "text": {
            "original": "Not having that which, having, makes them short.",
            "modernEn": "Not having the thing that would make them short.",
            "ko": "가지면 시간을 짧게 해 줄 것을 갖지 못해서지.",
            "source": "1.1"
          }
        },
        {
          "id": "oxymoron",
          "text": {
            "original": "O brawling love! O loving hate!",
            "modernEn": "Love that fights, hate that loves!",
            "ko": "아, 싸우는 사랑이여! 사랑하는 증오여!",
            "source": "1.1"
          },
          "ariaHint": {
            "original": "Lovely sounds, Romeo. Do you feel any of it?",
            "ko": "소리는 아름답구나, 로미오. 진심이 담겨 있니?"
          }
        },
        {
          "id": "plain",
          "text": {
            "original": "I love a woman who doesn't love me back.",
            "ko": "날 사랑하지 않는 여자를 사랑해."
          }
        }
      ],
      "note": "All three choices continue to s8."
    },
    {
      "id": "s8", "type": "dialogue", "speaker": "Benvolio",
      "line": {
        "original": "Be ruled by me; forget to think of her.",
        "modernEn": "Listen to me. Stop thinking about her.",
        "ko": "내 말을 듣게. 그녀를 잊어버려.",
        "source": "1.1"
      },
      "choices": [
        {
          "id": "honor",
          "text": { "original": "I gave my heart to Rosaline. I'll stay true.", "ko": "나는 로자린에게 마음을 주었다. 끝까지 지킬 거야." },
          "helixShift": "honor"
        },
        {
          "id": "defiance",
          "text": { "original": "Then teach me how to forget.", "ko": "그럼 잊는 법을 가르쳐 줘." },
          "helixShift": "defiance"
        }
      ],
      "after": {
        "speaker": "Benvolio",
        "line": {
          "original": "Examine other beauties.",
          "modernEn": "Look closely at other beautiful women.",
          "ko": "다른 아름다운 이들을 살펴보게.",
          "source": "1.1"
        }
      },
      "grantSkill": "examine"
    },
    {
      "id": "s9", "type": "skill", "speaker": "Capulet servant",
      "line": {
        "original": "I pray, sir, can you read?",
        "modernEn": "Excuse me, sir, can you read?",
        "ko": "실례지만 나리, 글을 읽을 줄 아십니까?",
        "source": "1.2"
      },
      "note": "The Capulet invitation appears in faded ink. Using Examine makes the names readable; the player then taps Rosaline. (In the play, Rosaline is on the list and Juliet is not.)",
      "requires": "examine",
      "target": "Rosaline",
      "hint": { "original": "Try a skill that lets you look closely.", "ko": "자세히 볼 수 있는 기술을 써 보세요." },
      "after": {
        "speaker": "Benvolio",
        "line": {
          "original": "The feast is at the great rich Capulet's. Go, and compare her face with some that I shall show.",
          "ko": "잔치는 부유한 캐풀렛 댁에서 열린다네. 가서 그녀의 얼굴을 내가 보여 줄 다른 얼굴들과 견주어 보게.",
          "source": "1.2 (adapted)"
        }
      },
      "grantSkill": "masque"
    },
    {
      "id": "s10", "type": "narration", "speaker": "Romeo",
      "note": "A mask rack outside the Capulet house; Mercutio and Benvolio wait. The player chooses a mask (cosmetic only).",
      "maskChoice": ["Moon", "Falcon", "Fox"],
      "lines": [{
        "original": "Give me a torch: I am not for this ambling;",
        "modernEn": "Give me a torch to carry. I'm not in the mood to dance.",
        "ko": "나에게 횃불을 주게. 나는 춤추고 다닐 기분이 아니야.",
        "source": "1.4"
      }],
      "grantSkill": "torch"
    },
    {
      "id": "s11", "type": "skill",
      "note": "Capulet guards stop masked guests. Using Masque lets Romeo pass.",
      "requires": "masque",
      "hint": { "original": "Guests here must be in disguise.", "ko": "이곳 손님은 변장을 해야 합니다." }
    },
    {
      "id": "s12", "type": "skill", "mode": "scan",
      "note": "A dark, crowded hall; four masked girls in the same dress. Torch evolves into Examine Body.",
      "line": {
        "original": "O, she doth teach the torches to burn bright!",
        "modernEn": "She makes the torches burn brighter!",
        "ko": "아, 그녀는 횃불에게 더 밝게 타오르는 법을 가르치는구나!",
        "source": "1.5",
        "speaker": "Romeo"
      },
      "evolveSkill": { "from": "torch", "to": "examine-body" },
      "ariaLine": {
        "original": "You're not looking at faces anymore, Romeo. You're seeing what they are.",
        "ko": "너는 이제 얼굴을 보는 게 아니야, 로미오. 그들이 무엇인지를 보는 거지."
      },
      "targets": [
        { "id": "ghoul", "label": { "original": "Ghoul", "ko": "굴" }, "scan": { "original": "Hungry, hiding under a mask.", "ko": "굶주린 채 가면 뒤에 숨어 있다." }, "correct": false },
        { "id": "zombie", "label": { "original": "Zombie", "ko": "좀비" }, "scan": { "original": "Dead, moved by a curse.", "ko": "죽었지만 저주에 이끌려 움직인다." }, "correct": false },
        { "id": "wax", "label": { "original": "Wax doll", "ko": "밀랍 인형" }, "scan": { "original": "An empty copy.", "ko": "속이 빈 복제품." }, "correct": false },
        { "id": "juliet", "label": { "original": "Human", "ko": "사람" }, "scan": { "original": "Alive, heart beating fast.", "ko": "살아 있고, 심장이 빠르게 뛴다." }, "correct": true }
      ],
      "wrong": { "note": "The fake dissolves into laughing smoke. Lose 1 HP (minimum 1) and try again." },
      "right": { "note": "The other fakes vanish, and Juliet's mask falls." }
    },
    {
      "id": "s13", "type": "cleared",
      "title": { "original": "Mission cleared: you met Juliet!", "ko": "미션 완료: 줄리엣을 만났다!" },
      "rewards": { "xp": 50, "skill": "pilgrim", "unlockCard": "juliet" },
      "letter": {
        "from": "prof-aria", "tag": "Verona",
        "body": {
          "original": "You saw clearly tonight. But you were not the only one watching Juliet. Something cold and hungry noticed her too. — A.",
          "ko": "오늘 밤 너는 분명히 보았다. 하지만 줄리엣을 지켜본 건 너만이 아니었다. 차갑고 굶주린 무언가도 그녀를 알아봤다. — A."
        }
      },
      "next": "Trigger Talking Quill club sorting for first-time players."
    }
  ]
}
```

## 8. Acceptance criteria

1. A new player (cleared localStorage) lands in the Verona Intro, can choose "Later," and otherwise plays s1–s13 on a 390 px wide phone screen without horizontal scrolling.
2. Helix values, skills and resume point survive a page reload.
3. Screens 9 and 11 cannot be passed without the required skill; the hint appears.
4. A wrong scan on s12 costs 1 HP (minimum 1) and allows retry.
5. On clear: Juliet card unlocked, Pilgrim in the skill belt, Aria's reply letter in the Mailbox, Talking Quill sorting offered.
6. Existing saves load without loss (`version: 1` unchanged).
7. No external font or network requests added; mission JSON is lazy-loaded.
8. `npm run build` and the existing type check pass.

## 9. Open decisions for Hyeri

- Text layer order for Lv. 1–9 (Korean first, per Game Maker) versus original first.
- Exact XP value for Mission 1.
- Whether Juliet's card uses a monogram until a portrait exists.
