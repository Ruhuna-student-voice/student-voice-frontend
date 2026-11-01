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

export default function TamilGuideline() {
  const steps = [
    {
      number: "1",
      title: "உங்கள் விவரங்களை உறுதிப்படுத்தவும்",
      description: '"Submit a case" என்பதைத் தேர்ந்தெடுக்கவும். உங்கள் மாணவர் பதிவு எண், முழுப் பெயர், மின்னஞ்சல் மற்றும் தொடர்பு எண் ஆகியவற்றை உள்ளிடவும். உங்கள் மின்னஞ்சலுக்கு அனுப்பப்பட்ட சரிபார்ப்பு குறியீட்டை உள்ளிடவும். மாணவர் கணக்கு தேவையில்லை.',
      icon: <CheckCircle className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "2",
      title: "உங்கள் கவலையை விவரிக்கவும்",
      description: "புகார் (Complaint) அல்லது முறையீடு (Grievance) என்பதைத் தேர்ந்தெடுக்கவும். ஒரு தலைப்பைச் சேர்த்து, தொடர்புடைய தேதிகள், இடங்கள் மற்றும் நீங்கள் எதிர்பார்க்கும் தீர்வு உட்பட என்ன நடந்தது என்பதை விளக்கவும்.",
      icon: <FileText className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "3",
      title: "ஆதாரங்களைச் சேர்த்து சமர்ப்பிக்கவும்",
      description: 'முடிந்தால் தொடர்புடைய ஆதரவு ஆவணங்களைப் பதிவேற்றவும். "Submit case" என்பதைத் தேர்ந்தெடுப்பதற்கு முன் உங்கள் விவரங்களைச் சரிபார்க்கவும். சமர்ப்பித்த பிறகு காட்டப்படும் வழக்கு குறிப்பு எண்ணை (reference number) பாதுகாப்பாக வைத்திருக்கவும்.',
      icon: <UploadCloud className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "4",
      title: "உங்கள் வழக்கைக் கண்காணிக்கவும்",
      description: '"Track my case" என்பதைத் தேர்ந்தெடுக்கவும். உங்கள் வழக்கு குறிப்பு மற்றும் சமர்ப்பிக்கப் பயன்படுத்திய மின்னஞ்சலை உள்ளிடவும். நிலை, தற்போதைய மதிப்பாய்வாளர் மற்றும் புதுப்பிப்புகளைப் பார்க்க அணுகல் குறியீட்டைச் சரிபார்க்கவும்.',
      icon: <Search className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "5",
      title: "செய்திகள் மற்றும் கருத்துக்கள்",
      description: "மதிப்பாய்வு செய்யும் குழுவிற்கு பதிலளிக்கவும் மற்றும் உங்கள் வழக்குப் பக்கத்திலிருந்து மேலதிக ஆதாரங்களை இணைக்கவும். முடிவுக்குப் பிறகு, நீங்கள் கருத்து தெரிவிக்கலாம் அல்லது ஒரு காரணத்துடன் மறுஆய்வு செய்யக் கோரலாம்.",
      icon: <MessageSquare className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "6",
      title: "பணியாளர் அணுகல் மற்றும் தனியுரிமை",
      description: 'அனுமதிக்கப்பட்ட பணியாளர்கள் தங்கள் பயனர்பெயர் மற்றும் கடவுச்சொல்லுடன் "Staff login" ஐப் பயன்படுத்துகின்றனர். மாணவர்கள் இந்த உள்நுழைவைப் பயன்படுத்துவதில்லை. உங்கள் அணுகல் குறியீடுகளை இரகசியமாக வைத்து, வழக்குக்குத் தொடர்புடைய தகவல்களை மட்டும் பகிரவும்.',
      icon: <Lock className="w-5 h-5 text-indigo-600" />
    }
  ];

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 text-justify">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:px-12">
        
        {/* Header / Title Section */}
        <div className="mb-8">
          
          <h3 className="text-3xl  font-bold text-gray-900">பயனர் வழிகாட்டிகள்</h3>
          <p className="text-xs text-gray-500 mt-1">மாணவர் புகார் மற்றும் முறையீட்டு முறையைப் பயன்படுத்துவது எப்படி</p>
        </div>

        {/* Back Button & Language Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-gray-100 gap-4">
          <Link to="/"className="inline-flex items-center text-xs font-medium !text-indigo-600 hover:text-indigo-500">
            <ArrowLeft className="w-4 h-4 mr-2" />
            முகப்புக்குத் திரும்பு
          </Link>
          
          <div className="flex items-center space-x-4 text-xs font-medium">
            <Link to="/englishGuide" className="text-gray-400 hover:text-gray-600 cursor-pointer">English</Link>
            <Link to="/sinhalaGuide" className="text-gray-400 hover:text-gray-600 cursor-pointer">සිංහල</Link>
            <Link to="/tamilGuide" className="text-indigo-600 border-b-2 border-indigo-600 pb-1 cursor-pointer">தமிழ்</Link>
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