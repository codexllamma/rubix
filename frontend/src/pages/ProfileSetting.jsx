import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useUser } from "@/context/UserContext"; 
import { DashboardSidebar } from "@/components/DashboardSidebar"; 
import {
  User,
  Mail,
  Phone,
  Shield,
  Bell,
  Camera,
  Save,
  Key,
  Smartphone,
  CheckCircle2,
  Building
} from "lucide-react";

// --- Animation Variants ---
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80, damping: 15 } }
};

// --- Updated Input Component ---
const InputGroup = ({ label, icon: Icon, value, onChange, name, type = "text", placeholder }) => (
  <div className="space-y-2">
    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{label}</label>
    <div className="relative group">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
        <Icon className="h-5 w-5" />
      </div>
      <input
        type={type}
        name={name}
        value={value} 
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400 shadow-sm"
      />
    </div>
  </div>
);

// --- Reusable Toggle Component ---
const ToggleSwitch = ({ label, description, defaultChecked }) => {
  const [isOn, setIsOn] = useState(defaultChecked);

  return (
    <div className="flex items-center justify-between p-5 rounded-2xl bg-white border border-slate-200 shadow-sm transition-all hover:border-blue-200">
      <div className="pr-8">
        <h4 className="text-sm font-bold text-slate-800">{label}</h4>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{description}</p>
      </div>
      <button
        onClick={() => setIsOn(!isOn)}
        className={`relative h-8 w-14 rounded-full transition-colors duration-300 flex-shrink-0 ${
          isOn ? "bg-blue-500" : "bg-slate-300"
        }`}
      >
        <motion.div
          className="absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow-md"
          animate={{ x: isOn ? 24 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
};

export default function ProfileSettings() {
  const { user, updateUser } = useUser();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    department: ""
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if(user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        department: user.department || ""
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    setIsSaving(true);
    updateUser(formData);
    setTimeout(() => setIsSaving(false), 2000); 
  };

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-sans">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[800px] h-[800px] bg-blue-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-200/40 rounded-full blur-[120px]" />
      </div>

      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto relative z-10">
        {/* Full Width Container */}
        <div className="w-full max-w-[1800px] mx-auto p-6 lg:p-10 pb-24">
          
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {/* Page Header */}
            <motion.div variants={itemVariants} className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">Profile Settings</h1>
                <p className="text-slate-500 font-medium text-lg">Manage your account settings and preferences.</p>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                className={`flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-white shadow-xl shadow-blue-500/20 transition-all ${
                  isSaving ? "bg-emerald-500" : "bg-slate-900 hover:bg-blue-600"
                }`}
              >
                {isSaving ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 animate-bounce" /> Saved!
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5" /> Save Changes
                  </>
                )}
              </motion.button>
            </motion.div>

            {/* 12-Column Grid Layout */}
            <div className="grid gap-8 lg:grid-cols-12">
              
              {/* LEFT COL: Profile & Security (Spans 4 columns) */}
              <motion.div variants={itemVariants} className="lg:col-span-4 space-y-8">
                
                {/* Profile Card */}
                <div className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/60 shadow-sm text-center">
                  <div className="relative w-40 h-40 mx-auto mb-6 group">
                    <div className="w-full h-full rounded-full p-1.5 bg-gradient-to-tr from-blue-500 to-indigo-500 shadow-lg">
                      <img 
                        src={`https://ui-avatars.com/api/?name=${formData.name || "User"}&background=random&size=200`} 
                        alt="Profile" 
                        className="w-full h-full rounded-full object-cover border-4 border-white"
                      />
                    </div>
                    <button className="absolute bottom-2 right-2 bg-slate-900 text-white p-3 rounded-full hover:bg-blue-600 transition-colors shadow-lg border-4 border-white cursor-pointer">
                      <Camera className="h-5 w-5" />
                    </button>
                  </div>
                  
                  <h2 className="text-2xl font-black text-slate-800 mb-1">{formData.name || "Student Name"}</h2>
                  <p className="text-slate-500 font-medium mb-6">Senior Student • {formData.department}</p>
                  
                  <div className="flex justify-center gap-3">
                    <span className="px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100 uppercase tracking-wide">
                      ID: 20248892
                    </span>
                    <span className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100 uppercase tracking-wide">
                      Active Status
                    </span>
                  </div>
                </div>

                {/* Security Card */}
                <div className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/60 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-blue-100 rounded-xl text-blue-600">
                        <Shield className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">Security</h3>
                  </div>
                  <div className="space-y-4">
                    <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-md text-left transition-all group">
                      <span className="font-bold text-slate-600 group-hover:text-blue-700">Change Password</span>
                      <Key className="h-5 w-5 text-slate-400 group-hover:text-blue-500" />
                    </button>
                    <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-md text-left transition-all group">
                      <span className="font-bold text-slate-600 group-hover:text-blue-700">Two-Factor Auth</span>
                      <Smartphone className="h-5 w-5 text-slate-400 group-hover:text-blue-500" />
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* RIGHT COL: Settings Forms (Spans 8 columns) */}
              <div className="lg:col-span-8 space-y-8">
                
                {/* Personal Information */}
                <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] p-8 lg:p-10 border border-white/60 shadow-sm">
                  <div className="flex items-center gap-3 mb-8 border-b border-slate-200/60 pb-6">
                    <div className="p-2.5 bg-blue-100 rounded-xl text-blue-600">
                        <User className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-800">Personal Information</h3>
                        <p className="text-slate-500 text-sm">Update your personal details here.</p>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-8">
                    <InputGroup 
                      label="Full Name" 
                      icon={User} 
                      name="name"
                      value={formData.name} 
                      onChange={handleChange} 
                    />
                    <InputGroup 
                      label="Email Address" 
                      icon={Mail} 
                      name="email"
                      value={formData.email} 
                      onChange={handleChange}
                      type="email" 
                    />
                    <InputGroup 
                      label="Phone Number" 
                      icon={Phone} 
                      name="phone"
                      value={formData.phone} 
                      onChange={handleChange}
                      type="tel" 
                    />
                    <InputGroup 
                      label="Department" 
                      icon={Building} 
                      name="department"
                      value={formData.department} 
                      onChange={handleChange}
                    />
                  </div>
                </motion.div>

                {/* Notification Preferences */}
                <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] p-8 lg:p-10 border border-white/60 shadow-sm">
                  <div className="flex items-center gap-3 mb-8 border-b border-slate-200/60 pb-6">
                    <div className="p-2.5 bg-amber-100 rounded-xl text-amber-600">
                        <Bell className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-800">Notifications</h3>
                        <p className="text-slate-500 text-sm">Manage how we communicate with you.</p>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <ToggleSwitch 
                      label="Exam Alerts" 
                      description="Get notified 1 hour before scheduled exams start." 
                      defaultChecked={true} 
                    />
                    <ToggleSwitch 
                      label="Grade Published" 
                      description="Receive an email when new results are available." 
                      defaultChecked={true} 
                    />
                    <ToggleSwitch 
                      label="Marketing Emails" 
                      description="Receive news about university events and clubs." 
                      defaultChecked={false} 
                    />
                    <ToggleSwitch 
                      label="Security Alerts" 
                      description="Get notified about login attempts." 
                      defaultChecked={true} 
                    />
                  </div>
                </motion.div>

              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}