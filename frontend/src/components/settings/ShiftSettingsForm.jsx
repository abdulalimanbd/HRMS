import React, { useEffect, useState } from 'react';
import client from '../../api/client';
import Button from '../common/Button';
import Input from '../common/Input';
import { toast } from 'react-toastify';

const ShiftSettingsForm = () => {
  const [data, setData] = useState({
    start_time: '',
    end_time: '',
    grace_minutes: '',
    late_after_minutes: ''
  });

  useEffect(() => {
    client.get('/shifts').then(res => setData(res.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await client.put('/shifts', data);
      toast.success('Shift Rules Updated!');
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow border">
      <h3 className="text-lg font-bold mb-4 text-gray-800">Office Time & Rules</h3>
      <div className="grid grid-cols-2 gap-6">
        <Input 
          label="Office Start Time" 
          type="time" 
          value={data.start_time} 
          onChange={e => setData({...data, start_time: e.target.value})} 
          required 
        />
        <Input 
          label="Office End Time" 
          type="time" 
          value={data.end_time} 
          onChange={e => setData({...data, end_time: e.target.value})} 
          required 
        />
        <Input 
          label="Grace Time (Minutes)" 
          type="number" 
          placeholder="15"
          value={data.grace_minutes} 
          onChange={e => setData({...data, grace_minutes: e.target.value})} 
        />
        <Input 
          label="Mark Late After (Minutes)" 
          type="number" 
          placeholder="15"
          value={data.late_after_minutes} 
          onChange={e => setData({...data, late_after_minutes: e.target.value})} 
        />
      </div>
      <div className="mt-4">
        <Button text="Save Shift Rules" type="submit" />
      </div>
    </form>
  );
};

export default ShiftSettingsForm;