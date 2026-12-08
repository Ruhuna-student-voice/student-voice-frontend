import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';

export default function Sidebar({ activeRole, activeTab, setActiveTab }) {
  const navigate = useNavigate();
  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'assigned', label: 'Assigned cases' },
    { id: 'messages', label: 'Messages' },
    { id: 'reports', label: 'Reports' },
    { id: 'profile', label: 'My profile' },
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-r border-[#f1f1f5] bg-white p-6 text-left shadow-sm lg:sticky lg:top-0 lg:h-screen lg:w-64">
      <div>
        {/* University Logo & Branding Header */}
        <div className="pb-6 border-b border-[#f1f1f5]">
          <div className="w-20 h-20 mb-3 flex items-center justify-start">
            <img 
              src={logo} 
              alt="University Logo" 
              className="w-full h-full object-contain" 
            />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1f1926] tracking-tight">STUDENT VOICE</h2>
            <p className="text-[10px] text-[#716e7a] font-semibold tracking-wider uppercase mt-0.5">FACULTY OF SCIENCE</p>
            <p className="text-[10px] text-[#716e7a] font-semibold tracking-wider uppercase">UNIVERSITY OF RUHUNA</p>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="mt-6">
          <p className="text-[11px] font-bold text-[#a19fa8] tracking-wider mb-3 uppercase">WORKSPACE</p>
          <ul className="flex flex-wrap gap-1 lg:block lg:space-y-1">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab && setActiveTab(item.id)}
                  className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
                    activeTab === item.id
                      ? 'bg-[#e4c1f9] text-[#4a154b]'
                      : 'text-[#716e7a] hover:bg-gray-50 hover:text-[#1f1926]'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Role Footer & Sign out */}
        <div className="mt-4 border-t border-[#f1f1f5] pt-4 lg:mt-0">
        <p className="text-xs font-semibold text-[#1f1926] mb-1 leading-tight">{activeRole}</p>
        <button type="button" onClick={() => navigate('/staff-login')} className="text-xs text-red-500 hover:underline font-medium">
          Sign out
        </button>
      </div>
    </aside>
  );
}
