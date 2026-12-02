import React, { createContext, useContext, useState, useCallback } from "react";
import { MasterclassTrackId } from "./aiMasterclassConfig";

export interface OpenRegisterModalOptions {
    includePdfMaterial?: boolean;
    trackId?: MasterclassTrackId;
}

interface AIMasterclassRegisterModalContextType {
    isOpen: boolean;
    initialIncludePdfMaterial: boolean;
    selectedTrackId: MasterclassTrackId;
    setSelectedTrackId: (trackId: MasterclassTrackId) => void;
    openRegisterModal: (options?: OpenRegisterModalOptions) => void;
    closeRegisterModal: () => void;
}

const AIMasterclassRegisterModalContext = createContext<AIMasterclassRegisterModalContextType>({
    isOpen: false,
    initialIncludePdfMaterial: false,
    selectedTrackId: "business",
    setSelectedTrackId: () => {},
    openRegisterModal: () => {},
    closeRegisterModal: () => {},
});

export const useAIMasterclassRegisterModal = () => useContext(AIMasterclassRegisterModalContext);

export const AIMasterclassRegisterModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [initialIncludePdfMaterial, setInitialIncludePdfMaterial] = useState(false);
    const [selectedTrackId, setSelectedTrackId] = useState<MasterclassTrackId>("business");

    const openRegisterModal = useCallback((options?: OpenRegisterModalOptions) => {
        const isOptionsObj =
            options &&
            typeof options === "object" &&
            ("includePdfMaterial" in options || "trackId" in options);

        setInitialIncludePdfMaterial(Boolean(isOptionsObj ? options.includePdfMaterial : false));
        if (isOptionsObj && options.trackId) {
            setSelectedTrackId(options.trackId);
        }
        setIsOpen(true);
    }, []);

    const closeRegisterModal = useCallback(() => {
        setIsOpen(false);
    }, []);

    return (
        <AIMasterclassRegisterModalContext.Provider
            value={{
                isOpen,
                initialIncludePdfMaterial,
                selectedTrackId,
                setSelectedTrackId,
                openRegisterModal,
                closeRegisterModal,
            }}
        >
            {children}
        </AIMasterclassRegisterModalContext.Provider>
    );
};
