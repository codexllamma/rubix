import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useUser } from "@/context/UserContext"; // 1. IMPORT CONTEXT
import { DashboardSidebar } from "../components/DashboardSidebar"; 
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

// --- Updated Input Component (Controlled) ---
// Changed to accept 'value', 'onChange', and 'name' for real-time state management
const InputGroup = ({ label, icon: Icon, value, onChange, name, type = "text", placeholder }) => (
  <div className="space-y-2">
    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>
    <div className="relative group">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
        <Icon className="h-4 w-4" />
      </div>
      <input
        type={type}
        name={name}
        value={value} 
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
      />
    </div>
  </div>
);

// --- Reusable Toggle Component ---
const ToggleSwitch = ({ label, description, defaultChecked }) => {
  const [isOn, setIsOn] = useState(defaultChecked);

  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
      <div className="pr-4">
        <h4 className="text-sm font-bold text-slate-700">{label}</h4>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => setIsOn(!isOn)}
        className={`relative h-7 w-12 rounded-full transition-colors duration-300 ${
          isOn ? "bg-blue-500" : "bg-slate-300"
        }`}
      >
        <motion.div
          className="absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm"
          animate={{ x: isOn ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
};

export default function ProfileSettings() {
  // 2. Get Global User Data & Updater Function
  const { user, updateUser } = useUser();
  
  // 3. Local State for the Form (Controlled Inputs)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    department: ""
  });

  const [isSaving, setIsSaving] = useState(false);

  // 4. Load global data into local form state when page loads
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

  // 5. Handle Typing Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 6. Save and Push to Global Context
  const handleSave = () => {
    setIsSaving(true);
    
    // This updates the Context, which instantly updates the Sidebar
    updateUser(formData);

    setTimeout(() => setIsSaving(false), 2000); 
  };

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-sans">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-blue-200/40 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-200/40 rounded-full blur-[100px]" />
      </div>

      {/* Sidebar - No props needed, it uses Context internally now */}
      <DashboardSidebar />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative z-10">
        <motion.div
          className="p-8 lg:p-12 max-w-5xl mx-auto pb-24"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {/* Page Header */}
          <motion.div variants={itemVariants} className="mb-10 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Profile Settings</h1>
              <p className="text-slate-500 font-medium">Manage your account settings and preferences.</p>
            </div>
            
            {/* Save Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSave}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white shadow-lg shadow-blue-500/25 transition-all ${
                isSaving ? "bg-emerald-500" : "bg-slate-900 hover:bg-blue-600"
              }`}
            >
              {isSaving ? (
                <>
                  <CheckCircle2 className="h-4 w-4 animate-bounce" /> Saved!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> Save Changes
                </>
              )}
            </motion.button>
          </motion.div>

          <div className="grid gap-8 lg:grid-cols-3">
            
            {/* LEFT COL: Profile Card */}
            <motion.div variants={itemVariants} className="lg:col-span-1 space-y-6">
              <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-white/60 shadow-sm text-center">
                <div className="relative w-32 h-32 mx-auto mb-4 group">
                  <div className="w-full h-full rounded-full p-1 bg-gradient-to-tr from-blue-500 to-indigo-500">
                    <img 
                      // Use global user name for avatar generation
                      src={`https://ui-avatars.com/api/?name=${formData.name || "User"}&background=random`} 
                      alt="Profile" 
                      className="w-full h-full rounded-full object-cover border-4 border-white"
                    />
                  </div>
                  <button className="absolute bottom-1 right-1 bg-slate-900 text-white p-2 rounded-full hover:bg-blue-600 transition-colors shadow-lg">
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
                
                {/* Display Live Name from Form Data */}
                <h2 className="text-xl font-bold text-slate-800">{formData.name || "Student Name"}</h2>
                <p className="text-sm text-slate-500 font-medium mb-4">Senior Student • {formData.department}</p>
                
                <div className="flex justify-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold border border-blue-100">
                    ID: 20248892
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold border border-emerald-100">
                    Active
                  </span>
                </div>
              </div>

              {/* Security Card */}
              <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-white/60 shadow-sm">
                <div className="flex items-center gap-2 mb-4 text-slate-800">
                  <Shield className="h-5 w-5 text-blue-500" />
                  <h3 className="font-bold">Security</h3>
                </div>
                <div className="space-y-4">
                  <button className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-left transition-colors group">
                    <span className="text-sm font-semibold text-slate-600 group-hover:text-blue-600">Change Password</span>
                    <Key className="h-4 w-4 text-slate-400 group-hover:text-blue-500" />
                  </button>
                  <button className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-left transition-colors group">
                    <span className="text-sm font-semibold text-slate-600 group-hover:text-blue-600">Two-Factor Auth</span>
                    <Smartphone className="h-4 w-4 text-slate-400 group-hover:text-blue-500" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* RIGHT COL: Settings Forms */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Personal Information */}
              <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white/60 shadow-sm">
                <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                  <User className="h-5 w-5 text-blue-500" />
                  <h3 className="text-lg font-bold text-slate-800">Personal Information</h3>
                </div>
                
                {/* KEY CHANGE: We now pass 'value', 'name', and 'onChange' 
                   so typing updates the 'formData' state.
                */}
                <div className="grid md:grid-cols-2 gap-6">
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
              <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white/60 shadow-sm">
                <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                  <Bell className="h-5 w-5 text-amber-500" />
                  <h3 className="text-lg font-bold text-slate-800">Notifications</h3>
                </div>
                
                <div className="grid gap-4">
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
                </div>
              </motion.div>

            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}