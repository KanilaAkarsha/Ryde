
import { useAuth, useSignUp } from '@clerk/expo'
import { type Href, Link, useRouter } from 'expo-router'
import React, {useState} from 'react'
import {Animated, Image, View, Text} from 'react-native'
import {images , icons} from "@/constants";
import InputField from "@/components/InputField";
import ScrollView = Animated.ScrollView;
import CustomButton from "@/components/CustomButton";
import OAuth from "@/components/OAuth";
import {ReactNativeModal} from "react-native-modal";
import {state} from "sucrase/dist/types/parser/traverser/base";
import {fetchAPI} from "@/lib/fetch";

const SignUp=() => {
    const { signUp, errors, fetchStatus } = useSignUp()
    const { isSignedIn } = useAuth()
    const router = useRouter()

    const [username, setUsername] = React.useState('')
    const [emailAddress, setEmailAddress] = React.useState('')
    const [password, setPassword] = React.useState('')
    const [code, setCode] = React.useState('')
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [verification, setVerification] = useState({
        state: "default",
    });




    const handleSubmit = async () => {

        const { error } = await signUp.password({
            emailAddress,
            password,
        })
        if (error) {
            console.error(JSON.stringify(error, null, 2))
            return
        }

        if (!error) {
            await signUp.verifications.sendEmailCode()

            if(signUp.status === 'missing_requirements' &&
                signUp.unverifiedFields.includes('email_address') &&
                signUp.missingFields.length === 0){
                setVerification({state: 'Pending'});
            }
        }

    }

    const handleVerify = async () => {
        await signUp.verifications.verifyEmailCode({
            code,
        })
        if (signUp.status === 'complete') {

            await fetchAPI("/(api)/user", {
                method: "POST",
                body: JSON.stringify({
                    name: username,
                    email: emailAddress,
                    clerkId: signUp.createdUserId,
                }),
            });

            await signUp.finalize({
                // Redirect the user to the home page after signing up
                navigate: ({ session, decorateUrl }) => {
                    if (session?.currentTask) {
                        // Handle pending session tasks
                        // See https://clerk.com/docs/guides/development/custom-flows/authentication/session-tasks
                        console.log(session?.currentTask)
                        return
                    }



                    const url = decorateUrl('/(root)/(tabs)/home')
                    if (url.startsWith('http')) {
                        window.location.href = url
                    } else {
                        router.push(url as Href)
                    }
                },
            })
        } else {
            // Check why the sign-up is not complete
            console.error('Sign-up attempt not complete:', signUp)
        }
    }
    if (signUp.status === 'complete' || isSignedIn) {
        return null
    }



    return (
        <ScrollView className="flex-1 bg-white">
            <View className="flex-1 bg-white">
            <View className="relative w-full h-[250px]">
                <Image source={images.signUpCar} className="z-0 w-full h-[250px]" />
                <Text className="text-2xl text-black font-JakartaBold absolute bottom-5 left-5">
                    Create Your Account
                </Text>
            </View>
            <View className="p-5">

                <InputField label="Name" placeholder="Enter name"

                            icon={icons.person}
                            value={username}
                            onChangeText={(username) => setUsername(username)}
                />

                <InputField
                    label="Email"
                    placeholder="Enter email"
                    autoCapitalize="none"
                    icon={icons.email}
                    textContentType="emailAddress"
                    keyboardType="email-address"
                    value={emailAddress}
                    onChangeText={(emailAddress) => setEmailAddress(emailAddress)}
                />
                {errors.fields.emailAddress && (
                    <Text className="text-red-500 text-sm mt-1">{errors.fields.emailAddress.message}</Text>
                )}
                <InputField
                    label="Password"
                    placeholder="Enter password"
                    icon={icons.lock}
                    secureTextEntry={true}
                    textContentType="password"
                    value={password}
                    onChangeText={(password) => setPassword(password)}
                />
                {errors.fields.password && (
                    <Text className="text-red-500 text-sm mt-1">{errors.fields.password.message}</Text>
                )}



                <CustomButton

                    onPress={handleSubmit}
                    title="Sign Up"
                    className="mt-6"
                />


                <OAuth />
                <Link
                    href="/sign-in"
                    className="text-lg text-center text-general-200 mt-10"
                >
                    Already have an account?{" "}
                    <Text className="text-primary-500">Log In</Text>
                </Link>
            </View>

             </View>

            <ReactNativeModal isVisible={verification.state === "Pending"}
                              onModalHide={() => {
                if (verification.state === "success") {
                    setShowSuccessModal(true);
                }
            }}>
                <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px]">
                    <Text className="font-JakartaExtraBold text-2xl mb-2">
                        Verification
                    </Text>
                    <Text className="font-Jakarta mb-5">
                        We've sent a verification code to {emailAddress}.
                    </Text>

                    <InputField
                        label="Code"
                        icon={icons.lock}
                        placeholder={"12345"}
                        value={code}
                        keyboardType="numeric"
                        onChangeText={(code) =>
                            setCode(code)
                        }
                    />

                    {errors.fields.code && (
                        <Text className="text-red-500 text-sm mt-1">{errors.fields.code.message}</Text>
                    )}

                    <CustomButton
                        title="Verify Email"
                        onPress={handleVerify}
                        className="mt-5 bg-success-500"
                    />

                    <CustomButton
                        title="Need a new code?"
                        onPress={() => signUp.verifications.sendEmailCode()}
                        className="mt-5 bg-success-500"
                    />



                </View>
            </ReactNativeModal>
            <ReactNativeModal isVisible={showSuccessModal}>
            <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px]">
                <Image
                    source={images.check}
                    className="w-[110px] h-[110px] mx-auto my-5"
                />
                <Text className="text-3xl font-JakartaBold text-center">
                    Verified
                </Text>
                <Text className="text-base text-gray-400 font-Jakarta text-center mt-2">
                    You have successfully verified your account.
                </Text>
                <CustomButton
                    title="Browse Home"
                    onPress={() => router.push(`/(root)/(tabs)/home`)}
                    className="mt-5"
                />
            </View>
        </ReactNativeModal>
            </ScrollView>

    )
}

export default SignUp

