import { createContext, useContext, useState } from 'react';

const ConfirmContext = createContext({});
export const useConfirm = () => useContext(ConfirmContext);

export const ConfirmProvider = ({ children }) => {
  const [modalState, setModalState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    onConfirm: () => {},
    onCancel: () => {},
  });

  const confirm = ({ title = 'Are you sure?', message = '', confirmText = 'Confirm', cancelText = 'Cancel' }) => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        title,
        message,
        confirmText,
        cancelText,
        onConfirm: () => {
          setModalState(prev => ({ ...prev, isOpen: false }));
          resolve(true);
        },
        onCancel: () => {
          setModalState(prev => ({ ...prev, isOpen: false }));
          resolve(false);
        }
      });
    });
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {modalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gold-200">
            <h3 className="text-xl font-serif font-bold text-heading mb-2">{modalState.title}</h3>
            <p className="text-body text-sm mb-6 leading-relaxed">{modalState.message}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={modalState.onCancel}
                className="px-4 py-2 rounded-xl text-sm font-medium text-body hover:bg-gold-50 transition"
              >
                {modalState.cancelText}
              </button>
              <button
                onClick={modalState.onConfirm}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-gold-600 transition shadow-md"
              >
                {modalState.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
};
