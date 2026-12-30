'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function SubmitPopup({ closeModal }: { closeModal: () => void }) {
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState<'event' | 'vtuber'>('event');

  const [formData, setFormData] = useState({
    title: '',
    name: '',
    agency: '',
    start: '',
    end: '',
    color: '',
    location: '',
    link: '',
    memo: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        submitType: activeTab,
      };

      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => null)) as {
        result?: string;
        message?: string;
      } | null;

      if (response.ok && result?.result === 'success') {
        alert(t('submit.success_alert'));
        setFormData({
          title: '',
          name: '',
          agency: '',
          start: '',
          end: '',
          color: '',
          location: '',
          link: '',
          memo: '',
        });
      } else {
        console.error('제보 실패:', response.status, result);
        alert(t('submit.error_alert'));
      }
    } catch (error) {
      console.error('제보 실패:', error);
      alert(t('submit.error_alert'));
    } finally {
      setIsSubmitting(false);
      closeModal();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        closeModal();
      }}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl relative border border-transparent dark:border-gray-700 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 transition-colors"
        >
          ✕
        </button>
        <h2 className="text-xl font-bold mb-4 dark:text-white">{t('submit.title')}</h2>

        <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
          <button
            type="button"
            className={`flex-1 py-2.5 text-sm font-semibold text-center transition-all border-b-2 ${
              activeTab === 'event'
                ? 'border-blue-500 text-blue-500 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('event')}
          >
            {t('submit.tab_event')}
          </button>
          <button
            type="button"
            className={`flex-1 py-2.5 text-sm font-semibold text-center transition-all border-b-2 ${
              activeTab === 'vtuber'
                ? 'border-blue-500 text-blue-500 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('vtuber')}
          >
            {t('submit.tab_vtuber')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'event' && (
            <>
              <div>
                <label className="vir-primary-label">{t('submit.event_title')}</label>
                <input
                  required
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="vir-primary-input"
                />
              </div>

              <div>
                <label className="vir-primary-label">{t('submit.vtuber_name')}</label>
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="vir-primary-input"
                />
              </div>

              <div className="flex space-x-4">
                <div className="w-3/5">
                  <label className="vir-primary-label">{t('submit.agency')}</label>
                  <input
                    type="text"
                    name="agency"
                    value={formData.agency}
                    onChange={handleChange}
                    placeholder={t('submit.agency_placeholder')}
                    className="vir-primary-input"
                  />
                </div>
                <div className="w-2/5">
                  <label className="vir-primary-label">{t('submit.color')}</label>
                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="#FF85C2"
                    className="vir-primary-input"
                  />
                </div>
              </div>

              <div className="flex space-x-4">
                <div className="w-1/2">
                  <label className="vir-primary-label">{t('submit.start_date')}</label>
                  <input
                    required
                    type="date"
                    name="start"
                    value={formData.start}
                    onChange={handleChange}
                    className="vir-primary-input"
                  />
                </div>
                <div className="w-1/2">
                  <label className="vir-primary-label">{t('submit.end_date')}</label>
                  <input
                    type="date"
                    name="end"
                    value={formData.end}
                    onChange={handleChange}
                    className="vir-primary-input"
                  />
                </div>
              </div>

              <div>
                <label className="vir-primary-label">{t('submit.location')}</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder={t('submit.location_placeholder')}
                  className="vir-primary-input"
                />
              </div>

              <div>
                <label className="vir-primary-label">{t('submit.link')}</label>
                <input
                  required
                  type="url"
                  name="link"
                  value={formData.link}
                  onChange={handleChange}
                  placeholder="X, YouTube, Twitch, etc..."
                  className="vir-primary-input"
                />
              </div>

              <div>
                <label className="vir-primary-label">{t('submit.memo')}</label>
                <textarea
                  name="memo"
                  rows={4}
                  value={formData.memo}
                  onChange={handleChange}
                  className="vir-primary-input"
                />
              </div>
            </>
          )}

          {activeTab === 'vtuber' && (
            <>
              <div>
                <label className="vir-primary-label">{t('submit.vtuber_name')}</label>
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="vir-primary-input"
                />
              </div>

              <div className="flex space-x-4">
                <div className="w-3/5">
                  <label className="vir-primary-label">{t('submit.agency')}</label>
                  <input
                    type="text"
                    name="agency"
                    value={formData.agency}
                    onChange={handleChange}
                    placeholder={t('submit.agency_placeholder')}
                    className="vir-primary-input"
                  />
                </div>
                <div className="w-2/5">
                  <label className="vir-primary-label">{t('submit.color')}</label>
                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="#FF85C2"
                    className="vir-primary-input"
                  />
                </div>
              </div>

              <div>
                <label className="vir-primary-label">{t('submit.link')}</label>
                <input
                  required={activeTab === 'vtuber'}
                  type="url"
                  name="link"
                  value={formData.link}
                  onChange={handleChange}
                  placeholder="https://youtube.com/@..."
                  className="vir-primary-input"
                />
              </div>

              <div>
                <label className="vir-primary-label">{t('submit.memo')}</label>
                <textarea
                  name="memo"
                  rows={4}
                  value={formData.memo}
                  onChange={handleChange}
                  className="vir-primary-input"
                />
              </div>
            </>
          )}

          <div className="pt-2 sticky bottom-0 bg-white dark:bg-gray-800 pb-2">
            <button type="submit" disabled={isSubmitting} className="vir-primary-btn w-full font-bold text-base">
              {isSubmitting ? t('submit.submitting') : t('submit.submit_btn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
