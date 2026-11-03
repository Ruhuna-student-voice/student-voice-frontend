import React from 'react';
import {Link} from 'react-router-dom';
import { 
  CheckCircle, 
  FileText, 
  UploadCloud, 
  Search, 
  MessageSquare, 
  Lock, 
  ArrowLeft 
} from 'lucide-react';

export default function SinhalaGuideline() {
  const steps = [
    {
      number: "1",
      title: "ඔබගේ තොරතුරු තහවුරු කරන්න",
      description: '"Submit a case" තෝරන්න. ඔබගේ ලියාපදිංචි අංකය, සම්පූර්ණ නම, විද්‍යුත් තැපැල් ලිපිනය සහ දුරකථන අංකය ඇතුළත් කරන්න. විද්‍යුත් තැපැලට ලැබෙන තහවුරු කිරීමේ කේතය ඇතුළත් කරන්න. ශිෂ්‍ය ගිණුමක් අවශ්‍ය නොවේ.',
      icon: <CheckCircle className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "2",
      title: "ඔබගේ ගැටළුව විස්තර කරන්න",
      description: "පැමිණිල්ලක් (Complaint) හෝ දුක්ගැනවිල්ලක් (Grievance) තෝරන්න. මාතෘකාවක් යොදන්න, සිදුවූ දේ, අදාළ දිනයන් සහ ස්ථානය මෙන්ම ඔබ අපේක්ෂා කරන විසඳුම පැහැදිලි කරන්න.",
      icon: <FileText className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "3",
      title: "සාක්ෂි එක් කර ඉදිරිපත් කරන්න",
      description: 'අදාළ සාක්ෂි හෝ ගොනු තිබේ නම් එක් කරන්න. තොරතුරු පරීක්ෂා කර "Submit case" කරන්න. ඉදිරිපත් කිරීමෙන් පසු ලැබෙන යොමු අංකය සුරක්ෂිතව තබාගන්න.',
      icon: <UploadCloud className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "4",
      title: "ප්‍රගතිය බලන්න",
      description: '"Track my case" තෝරන්න. යොමු අංකය සහ ඉදිරිපත් කිරීමේදී භාවිතා කළ විද්‍යුත් තැපැල ඇතුළත් කරන්න. ලැබෙන කේතය තහවුරු කර තත්ත්වය, දැනට සම්බන්ධීකරණය කරන නිලධාරියා සහ යාවත්කාලීන තොරතුරු බලන්න.',
      icon: <Search className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "5",
      title: "පණිවිඩ සහ ප්‍රතිචාර",
      description: "ඔබගේ සිද්ධියට අදාළ විමසුමෙන් සම්බන්ධ වන සංවාදයට පිළිතුරු සැපයීමට සහ තවත් සාක්ෂි එක් කිරීමට හැකිය. තීරණයෙන් පසු ප්‍රතිචාර ලබා දීමට හෝ හේතුවක් සමඟ නැවත විමර්ශනය කරන ලෙස ඉල්ලීම කළ හැකිය.",
      icon: <MessageSquare className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "6",
      title: "කාර්ය මණ්ඩල ප්‍රවේශය සහ පෞද්ගලිකත්වය",
      description: 'බලධාරී කාර්ය මණ්ඩලය "Staff login" හරහා පරිශීලක නාමය හා මුරපදය යොදා පිවිසේ. ශිෂ්‍යයන් මෙම පිවිසුම භාවිතා නොකරයි. ඔබගේ ප්‍රවේශ කේත රහසිගතව තබාගෙන සිද්ධියට අදාළ තොරතුරු පමණක් බෙදාහරින්න.',
      icon: <Lock className="w-5 h-5 text-indigo-600" />
    }
  ];

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 text-justify">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:px-12">
        
        {/* Header / Title Section */}
        <div className="mb-8">
          
          <h3 className="text-3xl  font-bold text-gray-900">පරිශීලක මාර්ගෝපදේශ</h3>
          <p className="text-xs text-gray-500 mt-1">ශිෂ්‍ය පැමිණිලි හා දුක්ගැනවිලි පද්ධතිය භාවිත කරන ආකාරය</p>
        </div>

        {/* Back Button & Language Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-gray-100 gap-4">
          <Link to="/"className="inline-flex items-center text-xs font-medium !text-indigo-600 !hover:text-indigo-500">
            <ArrowLeft className="w-4 h-4 mr-2" />
            <a href="/">
                 මුල් පිටුවට
            </a>
          </Link>
          
          <div className="flex items-center space-x-4 text-xs font-medium">
            <Link to="/englishGuide" className="text-gray-400 hover:text-gray-600 cursor-pointer">English</Link>
            <Link to="/sinhalaGuide" className="text-indigo-600 border-b-2 border-indigo-600 pb-1 cursor-pointer">සිංහල</Link>
            <Link to="/tamilGuide" className="text-gray-400 hover:text-gray-600 cursor-pointer">தமிழ்</Link>
          </div>
        </div>

        {/* Steps List */}
        <div className="space-y-6">
          {steps.map((step, index) => (
            <div key={index} className="flex items-start space-x-4">
              <div className="flex-shrink-0 mt-1">
                <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100">
                  {step.icon}
                </div>
              </div>
              <div>
                
                <h3 className="text-sm font-semibold text-gray-900">
                  {step.number} . {step.title}
                </h3>
                
                <p className="mt-1 text-xs text-gray-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}