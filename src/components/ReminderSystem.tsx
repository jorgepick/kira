import React, { useState, useEffect } from 'react';
import { 
  Bell, Plus, Trash2, Clock, Utensils, Moon, Check, 
  Bath, Syringe, Gamepad2, Stethoscope, ShoppingBag, Heart 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const PREDEFINED_ICONS = [
  { id: 'feeding', icon: Utensils, label: 'Comida', color: 'bg-orange-50 text-orange-800' },
  { id: 'nap', icon: Moon, label: 'Sueño', color: 'bg-indigo-50 text-indigo-700' },
  { id: 'bath', icon: Bath, label: 'Baño', color: 'bg-blue-50 text-blue-700' },
  { id: 'meds', icon: Syringe, label: 'Medicina', color: 'bg-rose-50 text-rose-700' },
  { id: 'play', icon: Gamepad2, label: 'Juego', color: 'bg-emerald-50 text-emerald-700' },
  { id: 'checkup', icon: Stethoscope, label: 'Médico', color: 'bg-stone-50 text-stone-700' },
  { id: 'diaper', icon: ShoppingBag, label: 'Pañal', color: 'bg-amber-50 text-amber-700' },
  { id: 'other', icon: Bell, label: 'Otro', color: 'bg-stone-50 text-stone-500' },
];

export interface Reminder {
  id: string;
  type: string;
  time: string;
  label: string;
  completed: boolean;
}

interface ReminderSystemProps {
  onAddFromAnalysis?: (reminder: Omit<Reminder, 'id' | 'completed'>) => void;
}

export const ReminderSystem: React.FC<ReminderSystemProps> = ({ }) => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newTime, setNewTime] = useState('');
  const [selectedIconId, setSelectedIconId] = useState('feeding');

  useEffect(() => {
    const handleAddReminder = (e: any) => {
      const { type, label, minutesFromNow } = e.detail;
      const now = new Date();
      now.setMinutes(now.getMinutes() + minutesFromNow);
      const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      const item: Reminder = {
        id: crypto.randomUUID(),
        label,
        time: timeString,
        type: type === 'nap' ? 'nap' : type === 'feeding' ? 'feeding' : 'other',
        completed: false
      };
      setReminders(prev => [...prev, item].sort((a, b) => a.time.localeCompare(b.time)));
    };

    window.addEventListener('add-kira-reminder', handleAddReminder);
    return () => window.removeEventListener('add-kira-reminder', handleAddReminder);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('kira_reminders');
    if (saved) {
      try {
        setReminders(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading reminders", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('kira_reminders', JSON.stringify(reminders));
  }, [reminders]);

  const addReminder = () => {
    if (!newLabel || !newTime) return;
    const item: Reminder = {
      id: crypto.randomUUID(),
      label: newLabel,
      time: newTime,
      type: selectedIconId,
      completed: false
    };
    setReminders(prev => [...prev, item].sort((a, b) => a.time.localeCompare(b.time)));
    setNewLabel('');
    setNewTime('');
    setSelectedIconId('feeding');
    setIsAdding(false);
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const toggleReminder = (id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
  };

  const IconRenderer = ({ type, size = 16 }: { type: string, size?: number }) => {
    const iconData = PREDEFINED_ICONS.find(i => i.id === type) || PREDEFINED_ICONS[PREDEFINED_ICONS.length - 1];
    const IconComponent = iconData.icon;
    return <IconComponent size={size} />;
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl border border-stone-100 rounded-[2rem] shadow-xl shadow-stone-200/20 p-4 flex flex-col min-h-0 h-full">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center space-x-2">
          <div className="bg-orange-50 p-1.5 rounded-lg border border-orange-100">
            <Clock className="text-orange-800" size={16} />
          </div>
          <h3 className="text-base font-serif font-bold text-stone-800">Tareas</h3>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={`p-1.5 rounded-full transition-all ${isAdding ? 'bg-orange-800 text-white rotate-45' : 'bg-stone-100 text-stone-500 hover:bg-stone-200'}`}
        >
          <Plus size={16} />
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-4 space-y-3 bg-stone-50/50 p-3 rounded-2xl border border-stone-100 shrink-0"
          >
            <div className="flex flex-col space-y-2">
              <input 
                type="text" 
                placeholder="¿Qué?" 
                value={newLabel}
                onChange={e => setNewLabel(e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs focus:outline-none shadow-sm focus:border-orange-300"
              />
              <div className="flex space-x-2">
                <input 
                  type="time" 
                  value={newTime}
                  onChange={e => setNewTime(e.target.value)}
                  className="flex-1 bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs focus:outline-none shadow-sm focus:border-orange-300"
                />
                <button 
                  onClick={addReminder}
                  disabled={!newLabel || !newTime}
                  className="bg-orange-800 text-white px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-50 shadow-md shadow-orange-100"
                >
                  OK
                </button>
              </div>
              <div className="grid grid-cols-8 gap-1">
                {PREDEFINED_ICONS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedIconId(item.id)}
                    className={`p-1.5 rounded-lg flex items-center justify-center transition-all border ${
                      selectedIconId === item.id 
                        ? 'border-orange-800 bg-orange-50' 
                        : 'border-transparent hover:bg-white'
                    }`}
                    title={item.label}
                  >
                    <item.icon size={14} className={selectedIconId === item.id ? 'text-orange-800' : 'text-stone-400'} />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {reminders.length === 0 ? (
          <div className="text-center py-4 px-2 flex flex-col items-center space-y-1">
            <Heart size={20} className="text-stone-200" />
            <p className="text-stone-400 text-[10px] italic">Sin tareas activas</p>
          </div>
        ) : (
          reminders.map(reminder => {
            const iconData = PREDEFINED_ICONS.find(i => i.id === reminder.type) || PREDEFINED_ICONS[PREDEFINED_ICONS.length - 1];
            return (
              <motion.div 
                key={reminder.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                  reminder.completed 
                    ? 'bg-stone-50 border-stone-50 opacity-60' 
                    : 'bg-white border-stone-100 shadow-sm'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => toggleReminder(reminder.id)}
                    className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                      reminder.completed 
                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                        : 'border-stone-200 text-transparent'
                    }`}
                  >
                    <Check size={12} />
                  </button>
                  <div className="flex items-center space-x-2">
                    <div className={`p-1.5 rounded-lg ${iconData.color.split(' ')[0]} ${reminder.completed ? 'grayscale opacity-50' : ''}`}>
                      <IconRenderer type={reminder.type} size={14} />
                    </div>
                    <div>
                      <p className={`text-[11px] font-bold leading-tight ${reminder.completed ? 'line-through text-stone-400' : 'text-stone-800'}`}>
                        {reminder.label}
                      </p>
                      <span className="text-[8px] text-stone-400 font-black tracking-widest leading-none">
                        {reminder.time}
                      </span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => deleteReminder(reminder.id)}
                  className="p-1 text-stone-300 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
