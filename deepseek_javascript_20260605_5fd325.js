import { useState, useEffect } from 'react';
import { useAuth } from '../lib/contexts/AuthContext';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const goalTemplates = [
  {
    id: 'capsule',
    title: 'Build a Capsule Wardrobe',
    description: 'Create a versatile 30-piece wardrobe',
    icon: '👔',
    steps: ['Declutter current wardrobe', 'Identify core pieces', 'Shop mindfully', 'Maintain quality over quantity'],
  },
  {
    id: 'professional',
    title: 'Dress More Professionally',
    description: 'Elevate your work wardrobe',
    icon: '💼',
    steps: ['Invest in blazers', 'Buy quality shoes', 'Add dress shirts', 'Accessorize appropriately'],
  },
  {
    id: 'confidence',
    title: 'Improve Confidence',
    description: 'Feel amazing in every outfit',
    icon: '✨',
    steps: ['Find your colors', 'Get properly fitted clothes', 'Try new styles', 'Post outfit photos'],
  },
  {
    id: 'unique',
    title: 'Develop a Unique Style',
    description: 'Stand out from the crowd',
    icon: '🎨',
    steps: ['Explore different aesthetics', 'Mix unexpected pieces', 'Follow style icons', 'Trust your instincts'],
  },
];

export default function FashionGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    if (user) {
      loadUserGoals();
    }
  }, [user]);

  const loadUserGoals = async () => {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const userData = userDoc.data();
    setGoals(userData.goals || []);
    setProgress(userData.goalProgress || {});
  };

  const addGoal = async (goalTemplate) => {
    const newGoal = {
      id: goalTemplate.id,
      title: goalTemplate.title,
      description: goalTemplate.description,
      steps: goalTemplate.steps,
      addedAt: new Date().toISOString(),
      completedSteps: [],
    };
    
    const updatedGoals = [...goals, newGoal];
    setGoals(updatedGoals);
    
    await updateDoc(doc(db, 'users', user.uid), {
      goals: updatedGoals,
    });
    
    toast.success(`Goal added: ${goalTemplate.title}`);
  };

  const toggleStep = async (goalId, stepIndex) => {
    const updatedGoals = goals.map(goal => {
      if (goal.id === goalId) {
        const completedSteps = goal.completedSteps.includes(stepIndex)
          ? goal.completedSteps.filter(s => s !== stepIndex)
          : [...goal.completedSteps, stepIndex];
        return { ...goal, completedSteps };
      }
      return goal;
    });
    
    setGoals(updatedGoals);
    await updateDoc(doc(db, 'users', user.uid), { goals: updatedGoals });
    
    const newProgress = { ...progress };
    newProgress[goalId] = (updatedGoals.find(g => g.id === goalId)?.completedSteps.length || 0) / 
                          (updatedGoals.find(g => g.id === goalId)?.steps.length || 1);
    setProgress(newProgress);
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-serif mb-2">Fashion Goals</h2>
        <p className="text-luxury-taupe">Track your style journey and celebrate progress</p>
      </div>

      {goals.length === 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {goalTemplates.map((goal) => (
            <motion.div
              key={goal.id}
              whileHover={{ y: -5 }}
              className="card p-6 text-center cursor-pointer"
              onClick={() => addGoal(goal)}
            >
              <div className="text-5xl mb-4">{goal.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{goal.title}</h3>
              <p className="text-luxury-taupe text-sm mb-4">{goal.description}</p>
              <button className="text-luxury-gold font-semibold">Set Goal →</button>
            </motion.div>
          ))}
        </div>
      )}

      {goals.length > 0 && (
        <div className="space-y-6">
          {goals.map((goal) => (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="card p-6"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold">{goal.title}</h3>
                  <p className="text-luxury-taupe">{goal.description}</p>
                </div>