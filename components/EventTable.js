// components/EventTable.js
import { useState } from 'react';

export default function EventTable({ events, onDelete, onUpdate }) {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  // Helper function to format date ranges for display
  const formatDateRange = (event) => {
    const startDate = new Date(event.date);
    
    // Check if we have enhanced date fields
    const hasEndDate = event.endDate && event.endDate !== event.startDate;
    
    if (hasEndDate) {
      const end = new Date(event.endDate);
      return `${startDate.toLocaleDateString()} - ${end.toLocaleDateString()}`;
    }
    
    return startDate.toLocaleDateString();
  };

  // Helper function to format time ranges for display
  const formatTimeRange = (event) => {
    const hasStartTime = event.startTime || event.time;
    const hasEndTime = event.endTime && event.endTime !== (event.startTime || event.time);
    
    if (hasStartTime && hasEndTime) {
      return `${event.startTime || event.time} - ${event.endTime}`;
    }
    
    return hasStartTime ? (event.startTime || event.time) : 'TBD';
  };

  const startEditing = (event) => {
    setEditingId(event._id);
    setEditData(event);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    const res = await fetch('/api/updateEvent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editData),
    });
    const data = await res.json();
    if (data.success) {
      onUpdate(editData);
      setEditingId(null);
    }
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/deleteEvent?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      onDelete(id);
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white rounded shadow">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-left py-2 px-4">Name</th>
            <th className="text-left py-2 px-4">Description</th>
            <th className="text-left py-2 px-4">Date Range</th>
            <th className="text-left py-2 px-4">Time Range</th>
            <th className="text-left py-2 px-4">Location</th>
            <th className="text-left py-2 px-4">Category</th>
            <th className="py-2 px-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event._id} className="border-t">
              <td className="py-2 px-4">
                {editingId === event._id ? (
                  <input
                    name="name"
                    value={editData.name}
                    onChange={handleChange}
                    className="border p-1 rounded w-full bg-white text-black"
                  />
                ) : (
                  <div className="font-medium">{event.name}</div>
                )}
              </td>
              <td className="py-2 px-4 max-w-xs">
                {editingId === event._id ? (
                  <textarea
                    name="description"
                    value={editData.description}
                    onChange={handleChange}
                    className="border p-1 rounded w-full bg-white text-black resize-none"
                    rows="2"
                  />
                ) : (
                  <div className="text-sm text-gray-600 truncate" title={event.description}>
                    {event.description}
                  </div>
                )}
              </td>
              <td className="py-2 px-4">
                {editingId === event._id ? (
                  <div className="space-y-1">
                    <input
                      name="startDate"
                      type="date"
                      value={editData.startDate?.split('T')[0] || editData.date?.split('T')[0]}
                      onChange={handleChange}
                      className="border p-1 rounded w-full bg-white text-black text-sm"
                      placeholder="Start Date"
                    />
                    <input
                      name="endDate"
                      type="date"
                      value={editData.endDate?.split('T')[0] || ''}
                      onChange={handleChange}
                      className="border p-1 rounded w-full bg-white text-black text-sm"
                      placeholder="End Date (optional)"
                    />
                  </div>
                ) : (
                  <div className="text-sm">
                    <div className="font-medium">{formatDateRange(event)}</div>
                    {(event.endDate && event.endDate !== event.startDate) && (
                      <div className="text-xs text-blue-600">Multi-day event</div>
                    )}
                  </div>
                )}
              </td>
              <td className="py-2 px-4">
                {editingId === event._id ? (
                  <div className="space-y-1">
                    <input
                      name="startTime"
                      type="time"
                      value={editData.startTime || editData.time || ''}
                      onChange={handleChange}
                      className="border p-1 rounded w-full bg-white text-black text-sm"
                      placeholder="Start Time"
                    />
                    <input
                      name="endTime"
                      type="time"
                      value={editData.endTime || ''}
                      onChange={handleChange}
                      className="border p-1 rounded w-full bg-white text-black text-sm"
                      placeholder="End Time (optional)"
                    />
                  </div>
                ) : (
                  <div className="text-sm">
                    <div className="font-medium">{formatTimeRange(event)}</div>
                    {(event.endTime && event.endTime !== (event.startTime || event.time)) && (
                      <div className="text-xs text-green-600">Extended time</div>
                    )}
                  </div>
                )}
              </td>
              <td className="py-2 px-4">
                {editingId === event._id ? (
                  <input
                    name="location"
                    value={editData.location || ''}
                    onChange={handleChange}
                    className="border p-1 rounded w-full bg-white text-black text-sm"
                    placeholder="Location"
                  />
                ) : (
                  <div className="text-sm text-gray-600">
                    {event.location || 'TBD'}
                  </div>
                )}
              </td>
              <td className="py-2 px-4">
                {editingId === event._id ? (
                  <select
                    name="category"
                    value={editData.category || ''}
                    onChange={handleChange}
                    className="border p-1 rounded w-full bg-white text-black text-sm"
                  >
                    <option value="">Select Category</option>
                    <option value="Seminar">Seminar</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Social">Social</option>
                    <option value="Religious">Religious</option>
                    <option value="Academic">Academic</option>
                  </select>
                ) : (
                  <div className="text-sm">
                    <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                      {event.category || 'General'}
                    </span>
                  </div>
                )}
              </td>
              <td className="py-2 px-4">
                <div className="flex gap-2 justify-center">
                  {editingId === event._id ? (
                    <>
                      <button 
                        onClick={handleUpdate} 
                        className="text-green-600 hover:text-green-800 px-2 py-1 text-sm font-medium"
                      >
                        Save
                      </button>
                      <button 
                        onClick={() => setEditingId(null)} 
                        className="text-gray-500 hover:text-gray-700 px-2 py-1 text-sm font-medium"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => startEditing(event)} 
                        className="text-blue-600 hover:text-blue-800 px-2 py-1 text-sm font-medium"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(event._id)} 
                        className="text-red-600 hover:text-red-800 px-2 py-1 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
