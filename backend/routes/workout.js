const express = require('express');
const router = express.Router();
const { getOpenAIClient } = require('../middleware/aiClient');

router.post('/plan', async (req, res) => {
  try {
    const { goal, fitnessLevel, daysPerWeek, targetMuscles, intensity } = req.body;

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json(getMockWorkoutPlan(goal, fitnessLevel, targetMuscles, intensity));
    }

    const openai = getOpenAIClient();
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are an elite sports scientist and strength coach. Create detailed training routines with biomechanics, posture cues, and tempo. Respond ONLY with valid JSON.' },
        {
          role: 'user',
          content: `Create a ${daysPerWeek || 4}-day workout program for: Goal: ${goal || 'muscle_gain'}, Level: ${fitnessLevel || 'intermediate'}, Target: ${targetMuscles || 'full body'}, Intensity: ${intensity || 'moderate'}.
          Return JSON: {
            "weeklySchedule": [{"day": string, "focus": string, "exercises": [{"name": string, "sets": number, "reps": string, "rest": string, "muscleGroup": string, "posture": string, "benefits": [string], "precautions": [string], "calories": number, "animationType": string}], "totalDuration": string}],
            "warmup": [string],
            "cooldown": [string],
            "progressionTips": [string]
          }`
        }
      ],
      temperature: 0.5
    });

    res.json(JSON.parse(completion.choices[0].message.content));
  } catch (error) {
    console.error('Workout plan error:', error.message);
    res.json(getMockWorkoutPlan(req.body.goal, req.body.fitnessLevel, req.body.targetMuscles, req.body.intensity));
  }
});

function getMockWorkoutPlan(goal = 'muscle_gain', level = 'intermediate', targetMuscles = 'full_body', intensity = 'moderate') {
  const g = (goal || '').toLowerCase();
  const t = (targetMuscles || '').toLowerCase();

  // 1. HEIGHT GROWTH & SPINAL DECOMPRESSION PROGRAM
  if (g.includes('height') || g.includes('spine') || t.includes('height') || t.includes('spine')) {
    return {
      weeklySchedule: [
        {
          day: 'Day 1: Spinal Decompression & Traction',
          focus: '🦒 Spinal Decompression & Growth Hormone Release',
          totalDuration: '35-45 min',
          exercises: [
            {
              name: 'Bar Hanging Decompression',
              sets: 4,
              reps: '45-60 sec hang',
              rest: '60s',
              muscleGroup: 'Spine & Latissimus',
              animationType: 'hanging',
              posture: 'Grip a pull-up bar firmly with an overhand grip. Relax shoulders and lower torso completely, allowing gravity to gently separate and decompress each intervertebral disc. Breathe deeply into your diaphragm.',
              benefits: ['Decompresses compressed spinal vertebrae', 'Maximizes natural standing height', 'Relieves lumbar nerve tension'],
              precautions: ['Do not swing violently', 'Engage core gently upon dismount', 'Step down smoothly'],
              calories: 25
            },
            {
              name: 'Cobra Spine Extension',
              sets: 3,
              reps: '12-15 slow reps',
              rest: '45s',
              muscleGroup: 'Spinal Erectors & Abdominals',
              animationType: 'cobra',
              posture: 'Lie prone face-down on mat. Place palms under shoulders, press up gently through forearms to lift chest while keeping pelvis flat on floor. Elongate neck upwards toward ceiling.',
              benefits: ['Stretches anterior spinal column', 'Combats forward hunching', 'Stimulates lumbar flexibility'],
              precautions: ['Do not crunch lower back', 'Keep shoulders pressed down away from ears'],
              calories: 20
            },
            {
              name: 'Cat-Cow Segmental Stretch',
              sets: 3,
              reps: '15 cycles',
              rest: '30s',
              muscleGroup: 'Full Spine & Pelvis',
              animationType: 'cat_cow',
              posture: 'On all fours on knees and palms. Inhale, dip abdomen toward floor, arch spine, look upward (Cow). Exhale, tuck tailbone, dome back up to ceiling (Cat).',
              benefits: ['Lubricates facet joints of entire spine', 'Improves posture alignment', 'Promotes micro-cartilage hydration'],
              precautions: ['Move vertebra by vertebra slowly without jerking'],
              calories: 18
            },
            {
              name: 'Pelvic Shift & Bridge Reach',
              sets: 3,
              reps: '12 reps (5s hold)',
              rest: '45s',
              muscleGroup: 'Glutes & Hip Flexors',
              animationType: 'bridge',
              posture: 'Lie flat on back with knees bent at 90°. Drive through heels to raise hips into full extension, reach alternating arm diagonally overhead to elongate lateral torso.',
              benefits: ['Decompresses thoracic spine', 'Releases anterior pelvic tilt to restore posture height', 'Strengthens glutes'],
              precautions: ['Do not hyperextend lumbar spine; squeeze glutes at top'],
              calories: 30
            }
          ]
        },
        {
          day: 'Day 2: Postural Elongation & Core Traction',
          focus: '📐 Posture Correction & Anti-Gravity Alignment',
          totalDuration: '40 min',
          exercises: [
            {
              name: 'Wall Angel & Cervical Retraction',
              sets: 3,
              reps: '15 reps',
              rest: '45s',
              muscleGroup: 'Upper Trapezius & Rhomboids',
              animationType: 'wall_stretch',
              posture: 'Stand flat against wall with back of head, thoracic spine, and sacrum touching. Slide arms up and down like snow angels while maintaining contact with wall.',
              benefits: ['Reverses forward head posture (tech neck)', 'Adds apparent 1-2cm of natural standing height', 'Opens rib cage'],
              precautions: ['Do not arch lower back away from wall'],
              calories: 22
            },
            {
              name: 'Superman Extension Hold',
              sets: 3,
              reps: '10 reps (4s hold)',
              rest: '45s',
              muscleGroup: 'Posterior Chain & Trapezius',
              animationType: 'superman',
              posture: 'Lie face down, extend arms and legs straight out. Simultaneously lift arms, chest, and thighs 4 inches off floor, imagining being pulled from both ends.',
              benefits: ['Strengthens posterior kinetic chain', 'Builds upright spine endurance', 'Fosters tall posture'],
              precautions: ['Look down at mat to keep neck neutral'],
              calories: 35
            }
          ]
        }
      ],
      warmup: ['5 min gentle arm sweeps and torso rotations', 'Standing forward fold with knee bend 60s', 'Gentle neck side-to-side stretch 30s each'],
      cooldown: ['Supine spinal twist 45s per side', 'Child\'s pose deep breathing 2 min', 'Gentle inverted wall leg elevation 3 min'],
      progressionTips: ['⏰ Practice daily in morning when spinal discs are naturally hydrated', '💧 Drink 3+ liters of water to keep intervertebral disc gelatinous nuclei hydrated', '😴 Sleep flat on back with thin ergonomic pillow for spinal alignment']
    };
  }

  // 2. PURE POWERLIFTING & RAW STRENGTH PROGRAM
  if (g.includes('strength') || g.includes('power')) {
    return {
      weeklySchedule: [
        {
          day: 'Day 1: Squat & Lower Body Force',
          focus: '🏋️ Heavy Barbell Squats & Leg Drive',
          totalDuration: '55-65 min',
          exercises: [
            {
              name: 'Heavy Barbell Back Squat',
              sets: 5,
              reps: '5 reps',
              rest: '180s',
              muscleGroup: 'Quadriceps, Glutes, Core',
              animationType: 'squat',
              posture: 'Rest barbell firmly on upper trapezius. Feet shoulder-width apart, deep diaphragmatic breath into belt. Hinge hips back and descend to 90° parallel. Drive through mid-foot explosively.',
              benefits: ['Maximum lower-body force output', 'High neural recruitment', 'Systemic testosterone & GH release'],
              precautions: ['Maintain braced Valsalva maneuver', 'Never let knees cave inward', 'Use safety pins in rack'],
              calories: 85
            },
            {
              name: 'Bulgarian Split Squat',
              sets: 3,
              reps: '8 per leg',
              rest: '90s',
              muscleGroup: 'Quads & Gluteus Medius',
              animationType: 'lunge',
              posture: 'Rear foot elevated on bench behind you. Hold dumbbells at sides, lower back knee toward ground until front thigh is parallel, push through front heel.',
              benefits: ['Fixes unilateral leg strength imbalances', 'Insane quad and glute strength'],
              precautions: ['Keep torso tall with slight forward hinge; protect front knee'],
              calories: 55
            }
          ]
        },
        {
          day: 'Day 2: Max Push & Chest Power',
          focus: '💥 Barbell Bench Press & Pushing Force',
          totalDuration: '50-60 min',
          exercises: [
            {
              name: 'Competition Barbell Bench Press',
              sets: 5,
              reps: '5 reps',
              rest: '180s',
              muscleGroup: 'Pectoralis Major & Triceps',
              animationType: 'bench_press',
              posture: 'Retract scapulae into bench, plant feet firmly. Grip bar just outside shoulder-width. Lower bar with controlled elbow tuck to lower sternum, press up explosively.',
              benefits: ['Primary horizontal pressing strength', 'Dense pectoral and tricep mass', 'Upper-body power'],
              precautions: ['Never bounce bar on rib cage', 'Keep wrists straight and stacked over elbows'],
              calories: 70
            },
            {
              name: 'Standing Overhead Military Press',
              sets: 4,
              reps: '6 reps',
              rest: '120s',
              muscleGroup: 'Anterior Deltoids & Triceps',
              animationType: 'overhead_press',
              posture: 'Stand tall with glutes and abs braced rock hard. Bar starting at upper chest, press directly overhead moving head forward once bar clears forehead.',
              benefits: ['True test of vertical pressing power', 'Core stability under axial load'],
              precautions: ['Do not arch lumbar spine excessively; squeeze glutes throughout'],
              calories: 55
            }
          ]
        },
        {
          day: 'Day 3: The King of Pulls - Deadlift',
          focus: '🦍 Conventional Deadlift & Posterior Chain',
          totalDuration: '55 min',
          exercises: [
            {
              name: 'Conventional Barbell Deadlift',
              sets: 5,
              reps: '3-5 reps',
              rest: '180s',
              muscleGroup: 'Posterior Chain, Glutes, Lats',
              animationType: 'deadlift',
              posture: 'Bar over mid-foot, shins touching bar. Grip outside knees, pull chest tall to take slack out of bar. Push floor away with legs while keeping spine locked in neutral.',
              benefits: ['Supreme posterior chain strength', 'Massive grip strength & trap density'],
              precautions: ['Never round lower back; drop weight if form deteriorates'],
              calories: 95
            },
            {
              name: 'Weighted Pull-ups',
              sets: 4,
              reps: '6-8 reps',
              rest: '120s',
              muscleGroup: 'Lats & Biceps',
              animationType: 'pullup',
              posture: 'Dead hang from bar with weight belt or bodyweight. Pull elbows down to ribs, chest touching bar, control descent.',
              benefits: ['Uncompromising upper-body pulling strength', 'V-taper lat width'],
              precautions: ['Avoid swinging or kipping'],
              calories: 50
            }
          ]
        }
      ],
      warmup: ['10 min dynamic mobility: leg swings, hip openers, thoracic rotations', 'Empty barbell practice sets: 2x10 squats, 2x10 presses'],
      cooldown: ['Hamstring stretching with resistance band 60s', 'Pigeon pose hip stretch 60s each', 'Dead-hang decompression 60s'],
      progressionTips: ['📈 Add 2.5kg each week on main compound lifts (Squat, Bench, Deadlift)', '⏳ Rest full 3 minutes between heavy sets for ATP replenishment', '🥩 Ensure 2.0g protein/kg bodyweight to support myofibrillar hypertrophy']
    };
  }

  // 3. TARGETED MUSCLE ISOLATION: ARMS, CHEST, LEGS, OR ABS
  if (t.includes('arm') || t.includes('bicep') || t.includes('tricep')) {
    return {
      weeklySchedule: [
        {
          day: 'Arm Day: Hypertrophy Arms & Forearms',
          focus: '💪 Bicep Peak & Horseshoe Triceps Isolation',
          totalDuration: '45 min',
          exercises: [
            {
              name: 'Standing Barbell Bicep Curl',
              sets: 4,
              reps: '10-12 reps',
              rest: '75s',
              muscleGroup: 'Biceps Brachii',
              animationType: 'bicep_curl',
              posture: 'Stand upright with shoulder blades back. Grip barbell shoulder-width, curl bar upwards keeping elbows pinned to sides. Squeeze biceps for 1 second at apex.',
              benefits: ['Direct bicep peak isolation', 'Brachialis hypertrophy', 'Forearm grip thickness'],
              precautions: ['Do not rock torso back and forth to create momentum'],
              calories: 35
            },
            {
              name: 'Tricep Rope Overhead Extension',
              sets: 4,
              reps: '12-15 reps',
              rest: '60s',
              muscleGroup: 'Triceps Long Head',
              animationType: 'overhead_press',
              posture: 'Face away from cable pulley with rope behind head. Press arms overhead and flare rope apart at top lockout. Feel deep stretch on long head on way down.',
              benefits: ['Targets long head of triceps for arm thickness', 'Constant cable tension'],
              precautions: ['Keep elbows tucked in close to ears'],
              calories: 30
            },
            {
              name: 'Hammer Dumbbell Curls',
              sets: 3,
              reps: '12 reps',
              rest: '60s',
              muscleGroup: 'Brachioradialis & Biceps',
              animationType: 'bicep_curl',
              posture: 'Hold dumbbells with neutral thumbs-up grip. Curl alternately to shoulder height without rotating wrists.',
              benefits: ['Builds forearm thickness and outer bicep width', 'Joint-friendly neutral grip'],
              precautions: ['Control the 3-second descent'],
              calories: 25
            }
          ]
        }
      ],
      warmup: ['Wrist rolls 30s', 'Light dumbbell curls 2x15', 'Light tricep pushdowns 2x15'],
      cooldown: ['Bicep wall stretch 30s per arm', 'Overhead tricep stretch 30s per arm'],
      progressionTips: ['Focus on 3-second eccentric negative to tear more muscle fibers']
    };
  }

  // DEFAULT HYPERTROPHY COMPLETE 4-DAY SPLIT
  return {
    weeklySchedule: [
      {
        day: 'Monday: Push Hypertrophy',
        focus: '💪 Pectorals, Deltoids & Triceps',
        totalDuration: '50-55 min',
        exercises: [
          {
            name: 'Barbell Bench Press',
            sets: 4,
            reps: '8-10',
            rest: '90s',
            muscleGroup: 'Chest',
            animationType: 'bench_press',
            posture: 'Lie flat on bench, grip slightly wider than shoulder-width, lower bar to mid-chest, press explosively upward. Keep feet flat on floor, back slightly arched.',
            benefits: ['Builds chest mass', 'Strengthens triceps', 'Improves horizontal push power'],
            precautions: ['Always use a spotter or safety bars', 'Do not bounce bar off chest', 'Keep wrists straight'],
            calories: 50
          },
          {
            name: 'Overhead Dumbbell Shoulder Press',
            sets: 4,
            reps: '10-12',
            rest: '75s',
            muscleGroup: 'Shoulders',
            animationType: 'overhead_press',
            posture: 'Sit upright, hold dumbbells at ear height. Press dumbbells up in arc overhead until they nearly touch. Lower slowly to shoulder level.',
            benefits: ['Full shoulder boulder capping', 'Upper body vertical push strength'],
            precautions: ['Do not flare elbows excessively', 'Keep core tight to protect lumbar'],
            calories: 45
          },
          {
            name: 'Bodyweight Push-ups',
            sets: 3,
            reps: '15-20',
            rest: '60s',
            muscleGroup: 'Chest & Core',
            animationType: 'pushup',
            posture: 'Hands shoulder-width apart, body rigid from head to heels. Lower chest until 1 inch off floor, push through palms.',
            benefits: ['Functional muscular endurance', 'Scapular mobility and core integration'],
            precautions: ['Do not let hips sag', 'Keep neck in neutral alignment'],
            calories: 30
          }
        ]
      },
      {
        day: 'Tuesday: Pull Hypertrophy',
        focus: '🔙 Lats, Trapezius & Biceps',
        totalDuration: '50-60 min',
        exercises: [
          {
            name: 'Full Pull-ups',
            sets: 4,
            reps: '8-10',
            rest: '90s',
            muscleGroup: 'Lats & Biceps',
            animationType: 'pullup',
            posture: 'Grip bar wider than shoulders, hang fully, pull chest to bar, squeeze lats at top, lower with control.',
            benefits: ['Best V-taper builder', 'Improves grip strength', 'Spinal decompression between sets'],
            precautions: ['Full range of motion', 'Avoid excessive swinging'],
            calories: 55
          },
          {
            name: 'Dumbbell Bicep Curls',
            sets: 4,
            reps: '12-15',
            rest: '60s',
            muscleGroup: 'Biceps',
            animationType: 'bicep_curl',
            posture: 'Stand tall, curl dumbbells from thighs to shoulders with palm supination. Squeeze peak contraction for 1 second.',
            benefits: ['Bicep peak hypertrophy', 'Forearm grip stability'],
            precautions: ['Keep elbows pinned at sides', 'Control the 3-second descent'],
            calories: 35
          }
        ]
      },
      {
        day: 'Thursday: Lower Body Foundation',
        focus: '🦵 Quads, Hamstrings & Glutes',
        totalDuration: '50-60 min',
        exercises: [
          {
            name: 'Barbell Back Squat',
            sets: 4,
            reps: '8-12',
            rest: '120s',
            muscleGroup: 'Quads & Glutes',
            animationType: 'squat',
            posture: 'Bar across upper traps, feet shoulder-width, toes angled 15° out. Sit back and down into hips until thighs are parallel with floor. Drive up through heels.',
            benefits: ['King of lower body development', 'Boosts natural growth hormone', 'Full core stabilization'],
            precautions: ['Keep knees in line with toes', 'Do not round lower back'],
            calories: 70
          },
          {
            name: 'Dumbbell Walking Lunges',
            sets: 3,
            reps: '12 per leg',
            rest: '75s',
            muscleGroup: 'Glutes & Quads',
            animationType: 'lunge',
            posture: 'Take a long stride forward, lower back knee until 1 inch off ground. Front knee stays over ankle. Push up into next stride.',
            benefits: ['Unilateral leg power', 'Glute elevation and balance'],
            precautions: ['Do not slam knee on floor', 'Keep chest proud'],
            calories: 50
          }
        ]
      },
      {
        day: 'Friday: Core & Spinal Traction',
        focus: '🧘 Core Stability, Abs & Spinal Health',
        totalDuration: '35 min',
        exercises: [
          {
            name: 'Isometric Core Plank',
            sets: 4,
            reps: '45-60s hold',
            rest: '45s',
            muscleGroup: 'Transverse Abdominis',
            animationType: 'plank',
            posture: 'Rest on forearms and toes. Form straight line from head to ankles. Draw belly button in, squeeze glutes and quads tight.',
            benefits: ['Deep core stabilization', 'Protects spine against lower back pain', 'Flat abdominal tone'],
            precautions: ['Never hold breath', 'Do not arch back'],
            calories: 25
          },
          {
            name: 'Bar Hanging Spinal Stretch',
            sets: 3,
            reps: '45s hang',
            rest: '45s',
            muscleGroup: 'Spinal Decompression & Lats',
            animationType: 'hanging',
            posture: 'Hang from pull-up bar, let hips and spine fully relax and lengthen under gravity. Breathe slowly.',
            benefits: ['Lengthens spine', 'Decompresses compressed intervertebral discs', 'Alleviates posture fatigue'],
            precautions: ['Dismount carefully without jumping'],
            calories: 15
          }
        ]
      }
    ],
    warmup: ['5 min light cardio', 'Dynamic arm circles & hip openers', 'Bodyweight squats 15 reps'],
    cooldown: ['Full body static stretching', 'Spinal twist 30s per side', 'Deep diaphragmatic recovery breathing'],
    progressionTips: ['📈 Aim to add 1 rep or 1-2kg every week for progressive overload', '💧 Hydrate with 500ml water pre-workout', '😴 Sleep 8 hours for muscle protein synthesis']
  };
}

module.exports = router;
