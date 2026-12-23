import { describe, it, expect } from '@jest/globals';
import withinDistance from '@/utils/withinDistance';
import { LocationObject, LocationObjectCoords } from 'expo-location';

const makeLocation = (updatedVals: Partial<LocationObjectCoords> = {}) : LocationObject => {
    const locationObject = {
    coords: 
        {latitude: 21, 
        longitude: 21, 
        accuracy: 10, 
        altitude: null, 
        altitudeAccuracy: null, 
        heading: null, 
        speed: null,
        ...updatedVals
    }, 

    timestamp: 
        22}
    return (
       {...locationObject}
    )
} 

describe('distance-checking', () => {
    it('returns true when distance is directly on target', () => {
        const location = makeLocation();
        expect (withinDistance(location, {latitude: 21, longitude: 21}, 15)).toBe(true);
    })

      it('returns true when distance is about 10m from target', () => {
        const location = makeLocation({latitude: 21.0001, longitude: 21.0001})
        expect (withinDistance(location, {latitude: 21, longitude: 21}, 15)).toBe(true);
    })

    it('returns false when distance is outside haversine of target', () => {
        const location = makeLocation({latitude: 21.0003, longitude: 21.0003})
        expect (withinDistance(location, {latitude: 21, longitude: 21}, 15)).toBe(false);
    })

    it('handles custom radius', () => {
        const location = makeLocation({latitude: 21, longitude: 21})
        expect (withinDistance(location, {latitude: 21.0004, longitude: 21.0004}, 100)).toBe(true);
        expect (withinDistance(location, {latitude: 21.0004, longitude: 21.0004}, 1)).toBe(false);
    })

    it('handles null user location', () => {
        expect (withinDistance(null,{latitude: 21.0004, longitude: 21.0004}, 100)).toBe(false);
    })

    it('handles null location accuracy', () => {
        const location = makeLocation({accuracy: null});
        expect (withinDistance(location,{latitude: 21, longitude: 21}, undefined)).toBe(false);
    })

    it ('handles an accuracy of 0', () => {
        const location = makeLocation({accuracy: 0});
        expect(withinDistance(location,{latitude: 21.0000, longitude: 21.000}, 0)).toBe(false);
    })

    it ('handles accuracy correctly', () => {
        const location = makeLocation({latitude: 21.00015, longitude: 21.00015, accuracy: 10});
        expect(withinDistance(location,{latitude: 21.0000, longitude: 21.000}, 15)).toBe(true);
        const inaccurateLocation = makeLocation({latitude: 21.00015, longitude: 21.00015, accuracy: 1});
        expect(withinDistance(inaccurateLocation,{latitude: 21.0000, longitude: 21.000}, 15)).toBe(false);
    })
})