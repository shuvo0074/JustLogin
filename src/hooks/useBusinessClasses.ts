import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchClasses } from '../store/slices/businessesSlice';
import { selectSelectedBusiness, selectAvailableClasses, selectClassesLoading, selectClassesError } from '../store/slices/businessesSlice';
import { AppDispatch } from '../store';

export const useBusinessClasses = () => {
  const dispatch = useDispatch<AppDispatch>();
  const selectedBusiness = useSelector(selectSelectedBusiness);
  const availableClasses = useSelector(selectAvailableClasses);
  const classesLoading = useSelector(selectClassesLoading);
  const classesError = useSelector(selectClassesError);

  useEffect(() => {
    if (selectedBusiness?.id) {
      dispatch(fetchClasses(selectedBusiness.id));
    }
  }, [selectedBusiness?.id, dispatch]);

  return {
    availableClasses,
    classesLoading,
    classesError,
    selectedBusiness,
  };
};
