import { serve } from '../workers/once';
import { bcryptJob } from './bcrypt';

serve(bcryptJob);
