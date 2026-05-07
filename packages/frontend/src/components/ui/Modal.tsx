import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export type ModalVariant = 'success' | 'error' | 'info' | 'confirm';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  message?: ReactNode;
  variant?: ModalVariant;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
}

const VARIANT_STYLES: Record<ModalVariant, { icon: string; bannerBg: string; titleColor: string; primaryBtn: string }> = {
  success: {
    icon: '🎉',
    bannerBg: 'bg-green-100',
    titleColor: 'text-green-800',
    primaryBtn: 'bg-green-600 hover:bg-green-700',
  },
  error: {
    icon: '⚠️',
    bannerBg: 'bg-red-50',
    titleColor: 'text-red-600',
    primaryBtn: 'bg-red-600 hover:bg-red-700',
  },
  info: {
    icon: 'ℹ️',
    bannerBg: 'bg-blue-50',
    titleColor: 'text-blue-600',
    primaryBtn: 'bg-blue-600 hover:bg-blue-700',
  },
  confirm: {
    icon: '🤔',
    bannerBg: 'bg-amber-50',
    titleColor: 'text-amber-700',
    primaryBtn: 'bg-amber-600 hover:bg-amber-700',
  },
};

export default function Modal({
  open,
  onClose,
  title,
  message,
  variant = 'info',
  confirmText = '知道了',
  cancelText = '取消',
  onConfirm,
}: Props) {
  const styles = VARIANT_STYLES[variant];
  const isConfirm = variant === 'confirm' || onConfirm !== undefined;

  return (
    <Transition show={open} as={Fragment}>
      <Dialog as="div" className="relative z-[999]" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" aria-hidden="true" />
        </Transition.Child>

        <div className="fixed inset-0 flex items-center justify-center px-4">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <Dialog.Panel className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
              <div className={`p-4 flex items-center justify-center ${styles.bannerBg}`} aria-hidden="true">
                <span className="text-4xl">{styles.icon}</span>
              </div>
              <div className="p-6 text-center">
                <Dialog.Title className={`text-xl font-black mb-2 ${styles.titleColor}`}>
                  {title}
                </Dialog.Title>
                {message && (
                  <Dialog.Description as="div" className="text-gray-600 mb-6 leading-relaxed whitespace-pre-line text-sm">
                    {message}
                  </Dialog.Description>
                )}

                {isConfirm ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="py-3 rounded-xl font-bold text-gray-600 border border-gray-200 hover:bg-gray-50"
                    >
                      {cancelText}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onConfirm?.();
                        onClose();
                      }}
                      className={`py-3 rounded-xl font-bold text-white shadow-md ${styles.primaryBtn}`}
                    >
                      {confirmText}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className={`w-full py-3 rounded-xl font-bold text-white shadow-md ${styles.primaryBtn}`}
                  >
                    {confirmText}
                  </button>
                )}
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  );
}
