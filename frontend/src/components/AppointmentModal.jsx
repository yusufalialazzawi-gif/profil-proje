import React, { useState, useEffect, useContext } from 'react';
import { X, Calendar, Clock, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AuthContext } from '../contexts/AuthContext';
import API from '../services/api';

export default function AppointmentModal({ isOpen, onClose }) {
  const { user } = useContext(AuthContext);

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [type, setType] = useState('Consultation');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [clientName, setClientName] = useState(user ? user.name : '');
  const [clientEmail, setClientEmail] = useState(user ? user.email : '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (date) {
      API.get(`/appointments/slots?date=${date}`)
        .then((res) => {
          setSlots(res.data.slots || []);
        })
        .catch(() => setSlots([]));
    }
  }, [date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTime) {
      setErrorMsg('Please select a time slot.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      await API.post('/appointments/book', {
        clientName,
        clientEmail,
        type,
        date,
        time: selectedTime,
        durationMinutes,
        notes,
      });

      setSuccess(true);
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error booking appointment.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative max-w-lg w-full bg-surface rounded-2xl border border-border shadow-2xl overflow-hidden p-6 animate-fadeIn">
        
        <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-text text-base">Book an Appointment</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-textSecondary hover:text-text hover:bg-bg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="text-center py-8 space-y-4">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
            <h4 className="text-lg font-bold text-text">Appointment Requested!</h4>
            <p className="text-xs text-textSecondary max-w-xs mx-auto">
              Your appointment for <strong>{date} at {selectedTime}</strong> has been submitted. Sayif will confirm your request shortly via email.
            </p>
            <button
              onClick={() => { setSuccess(false); onClose(); }}
              className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 font-medium">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-textSecondary font-semibold mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
              <div>
                <label className="block text-textSecondary font-semibold mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-textSecondary font-semibold mb-1">Topic / Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                >
                  <option value="Consultation">General Consultation</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Video Editing">Video Editing (No Music)</option>
                  <option value="Presentation">Presentation / Slide Design</option>
                </select>
              </div>

              <div>
                <label className="block text-textSecondary font-semibold mb-1">Duration</label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                >
                  <option value={30}>30 Minutes</option>
                  <option value={60}>60 Minutes</option>
                  <option value={90}>90 Minutes</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-textSecondary font-semibold mb-1">Select Date</label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
            </div>

            {/* Time slots */}
            <div>
              <label className="block text-textSecondary font-semibold mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-primary" /> Available Time Slots
              </label>
              <div className="grid grid-cols-4 gap-2 max-h-36 overflow-y-auto p-1">
                {slots.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={s.isBooked}
                    onClick={() => setSelectedTime(s.time)}
                    className={`py-2 rounded-lg border font-semibold text-[11px] transition-all ${
                      s.isBooked
                        ? 'opacity-40 line-through bg-bg border-border text-textSecondary cursor-not-allowed'
                        : selectedTime === s.time
                        ? 'bg-primary text-white border-primary shadow'
                        : 'bg-surface border-border text-text hover:border-primary'
                    }`}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-textSecondary font-semibold mb-1">Additional Notes</label>
              <textarea
                rows={2}
                placeholder="Briefly describe what you would like to discuss..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-white font-bold hover:opacity-90 transition-opacity"
            >
              {loading ? 'Submitting...' : 'Confirm Appointment'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
