
import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Plus, Sparkles, Loader2, ChevronRight, Check } from 'lucide-react';
import { CalendarEvent, Language } from '../types';
import { DICTIONARY } from '../constants';
import { suggestOutfitForCalendarEvent } from '../services/geminiService';
import { save, load, STORAGE_KEYS } from '../services/storageService';

interface Props {
  language: Language;
}

const SmartCalendar: React.FC<Props> = ({ language }) => {
  const T = DICTIONARY[language];
  
  // Mock days for demo (Simulating a week)
  const days = [
      { id: 'mon', name: 'Mon', full: 'Monday' },
      { id: 'tue', name: 'Tue', full: 'Tuesday' },
      { id: 'wed', name: 'Wed', full: 'Wednesday' },
      { id: 'thu', name: 'Thu', full: 'Thursday' },
      { id: 'fri', name: 'Fri', full: 'Friday' },
      { id: 'sat', name: 'Sat', full: 'Saturday' },
      { id: 'sun', name: 'Sun', full: 'Sunday' },
  ];

  // PERSISTENT STATE
  const [events, setEvents] = useState<CalendarEvent[]>(() => load(STORAGE_KEYS.CALENDAR, []));
  
  // SAVE EFFECT
  useEffect(() => {
      save(STORAGE_KEYS.CALENDAR, events);
  }, [events]);

  const [activeDay, setActiveDay] = useState('mon');
  const [newEventTitle, setNewEventTitle] = useState('');
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);

  const handleAddEvent = () => {
      if (!newEventTitle) return;
      const newEvent: CalendarEvent = {
          id: Date.now().toString(),
          day: activeDay,
          title: newEventTitle,
      };
      setEvents([...events, newEvent]);
      setNewEventTitle('');
  };

  const handleGetAdvice = async (event: CalendarEvent) => {
      setAnalyzingId(event.id);
      try {
          const suggestion = await suggestOutfitForCalendarEvent(event.title, language);
          if (suggestion) {
              setEvents(prev => prev.map(e => e.id === event.id ? { ...e, suggestion, isAnalyzed: true } : e));
          }
      } catch (e) {
          console.error(e);
      } finally {
          setAnalyzingId(null);
      }
  };

  const activeEvents = events.filter(e => e.day === activeDay);

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col md:flex-row h-full min-h-[500px]">
        {/* Sidebar / Day Selector */}
        <div className="md:w-1/4 bg-slate-50 p-4 border-r border-slate-100 flex flex-col">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <CalendarIcon size={20} className="text-blue-600"/> {T.calendarTitle}
            </h3>
            <div className="space-y-2 flex-1 overflow-y-auto">
                {days.map(day => {
                    const count = events.filter(e => e.day === day.id).length;
                    return (
                        <button
                            key={day.id}
                            onClick={() => setActiveDay(day.id)}
                            className={`w-full text-left p-3 rounded-lg flex justify-between items-center transition-all ${activeDay === day.id ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-slate-200 text-slate-600'}`}
                        >
                            <span className="font-medium">{day.full}</span>
                            {count > 0 && <span className={`text-xs px-2 py-0.5 rounded-full ${activeDay === day.id ? 'bg-white/20' : 'bg-blue-100 text-blue-600'}`}>{count}</span>}
                        </button>
                    )
                })}
            </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 flex flex-col bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-50">
            <div className="mb-6">
                <h4 className="text-xl font-bold text-slate-800 mb-2">{T.calendarAddEvent}</h4>
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={newEventTitle}
                        onChange={(e) => setNewEventTitle(e.target.value)}
                        placeholder={T.calendarEventName}
                        className="flex-1 border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                        onKeyDown={(e) => e.key === 'Enter' && handleAddEvent()}
                    />
                    <button 
                        onClick={handleAddEvent}
                        disabled={!newEventTitle}
                        className="bg-slate-900 text-white px-4 py-3 rounded-lg hover:bg-black disabled:opacity-50 transition-colors"
                    >
                        <Plus />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4">
                {activeEvents.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50">
                        <CalendarIcon size={48} className="mb-2"/>
                        <p>{T.calendarSubtitle}</p>
                    </div>
                ) : (
                    activeEvents.map(event => (
                        <div key={event.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 animate-fade-in-up">
                            <div className="flex justify-between items-start mb-3">
                                <h5 className="font-bold text-lg text-slate-800">{event.title}</h5>
                                {!event.isAnalyzed && (
                                    <button 
                                        onClick={() => handleGetAdvice(event)}
                                        disabled={analyzingId === event.id}
                                        className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full font-bold hover:bg-indigo-100 flex items-center gap-1 transition-colors"
                                    >
                                        {analyzingId === event.id ? <Loader2 size={12} className="animate-spin"/> : <Sparkles size={12}/>}
                                        {analyzingId === event.id ? T.calendarAnalyzing : T.calendarGetAdvice}
                                    </button>
                                )}
                            </div>
                            
                            {event.suggestion && (
                                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-lg border border-blue-100 text-sm text-slate-700 animate-fade-in">
                                    <div className="font-bold text-blue-600 text-xs mb-1 flex items-center gap-1">
                                        <Sparkles size={10} /> {T.calendarSuggestion}
                                    </div>
                                    {event.suggestion}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    </div>
  );
};

export default SmartCalendar;
